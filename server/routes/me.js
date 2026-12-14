const router = require("express").Router;
const bcrypt = require("bcryptjs");
const multer = require("multer");
const { saveImage } = require("../services/upload");
const { bad, PREMIUM_PRICE } = require("../services/pricing");

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

module.exports = (ctx) => {
  const r = router();
  const { db } = ctx;
  const tickets = new Map();

  /* EventSource cannot send headers, so it gets a one-time ticket. */
  r.get("/stream", (req, res) => {
    const userId = tickets.get(req.query.ticket);
    tickets.delete(req.query.ticket);
    if (!userId) return res.status(401).end();
    ctx.hub.add(req, res, userId);
  });

  r.use(ctx.auth);

  r.post("/stream-ticket", (req, res) => {
    const ticket = ctx.newId();
    tickets.set(ticket, req.user.id);
    setTimeout(() => tickets.delete(ticket), 30000).unref();
    res.json({ ticket });
  });

  r.get("/", (req, res) => res.json({ user: ctx.publicUser(req.user), rewardBalance: ctx.rewardBalance(req.user.id) }));

  r.put("/", async (req, res, next) => {
    try {
      const patch = {};
      if ("name" in req.body) {
        patch.name = String(req.body.name).trim().slice(0, 60);
        if (!patch.name) throw bad("Name cannot be empty");
      }
      if ("phone" in req.body) {
        patch.phone = String(req.body.phone).replace(/[\s-]/g, "");
        if (patch.phone && !/^\+?\d{10,14}$/.test(patch.phone)) throw bad("Enter a valid phone number");
      }
      if (req.body.settings) {
        const s = req.body.settings;
        patch.settings = { email: Boolean(s.email), sms: Boolean(s.sms), push: Boolean(s.push) };
      }
      if (req.body.password) {
        if (String(req.body.password).length < 6) throw bad("Password must contain at least 6 characters.");
        if (!(await bcrypt.compare(String(req.body.currentPassword || ""), req.user.passwordHash))) throw bad("Current password is wrong");
        patch.passwordHash = await bcrypt.hash(String(req.body.password), 10);
      }
      res.json({ user: ctx.publicUser(db.update("users", req.user.id, patch)) });
    } catch (err) {
      next(err);
    }
  });

  r.post("/avatar", upload.single("image"), async (req, res, next) => {
    try {
      const avatar = await saveImage(req.file, ctx.config);
      res.json({ user: ctx.publicUser(db.update("users", req.user.id, { avatar })) });
    } catch (err) {
      next(err);
    }
  });

  r.put("/favorites", (req, res) => {
    if (!Array.isArray(req.body.ids)) throw bad("ids must be a list");
    const favorites = [...new Set(req.body.ids.filter((id) => typeof id === "string"))].slice(0, 200);
    db.update("users", req.user.id, { favorites });
    res.json({ favorites });
  });

  r.get("/reviews", (req, res) =>
    res.json({
      reviews: db.find("reviews", (x) => x.userId === req.user.id).map((x) => ({ ...x, title: ctx.findItem(x.itemId)?.name || "Removed item" })).reverse(),
    }),
  );

  r.post("/reviews", (req, res) => {
    const item = ctx.mustItem(req.body.itemId);
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim().slice(0, 500);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw bad("Choose a rating from 1 to 5");
    const existing = db.one("reviews", (x) => x.userId === req.user.id && x.itemId === item.id);
    const data = { rating, comment, date: ctx.today() };
    const review = existing
      ? db.update("reviews", existing.id, data)
      : db.insert("reviews", { id: ctx.newId(), userId: req.user.id, itemId: item.id, ...data });
    res.status(existing ? 200 : 201).json({ review });
  });

  r.delete("/reviews/:id", (req, res) => {
    const review = db.get("reviews", req.params.id);
    if (!review || review.userId !== req.user.id) throw bad("Review not found", 404);
    db.remove("reviews", review.id);
    res.json({ ok: true });
  });

  r.get("/notifications", (req, res) =>
    res.json({ notifications: db.find("notifications", (n) => n.userId === req.user.id).slice(-30).reverse() }),
  );
  r.post("/notifications/read", (req, res) => {
    db.find("notifications", (n) => n.userId === req.user.id && !n.read).forEach((n) => db.update("notifications", n.id, { read: true }));
    res.json({ ok: true });
  });

  r.get("/outbox", (req, res) => res.json({ messages: db.find("outbox", (m) => m.userId === req.user.id).slice(-20).reverse() }));

  r.post("/push", (req, res) => {
    const sub = req.body.subscription;
    if (!sub?.endpoint?.startsWith("https://")) throw bad("Invalid subscription");
    db.find("subscriptions", (s) => s.subscription.endpoint === sub.endpoint).forEach((s) => db.remove("subscriptions", s.id));
    db.insert("subscriptions", { id: ctx.newId(), userId: req.user.id, subscription: sub });
    res.status(201).json({ ok: true });
  });

  /* Membership: paid tier. In demo mode it is activated directly. */
  r.post("/membership", async (req, res, next) => {
    try {
      if (req.user.membership === "premium") throw bad("You are already a Premium member");
      if (!ctx.payments.enabled) {
        return res.json({ user: ctx.publicUser(db.update("users", req.user.id, { membership: "premium" })) });
      }
      const { orderId, paymentId, signature } = req.body;
      if (!orderId) {
        const order = await ctx.payments.createOrder(PREMIUM_PRICE, "premium");
        db.update("users", req.user.id, { premiumOrder: order.id });
        return res.json({ order });
      }
      if (orderId !== req.user.premiumOrder || !ctx.payments.verify(orderId, paymentId, signature)) throw bad("Payment verification failed");
      res.json({ user: ctx.publicUser(db.update("users", req.user.id, { membership: "premium" })) });
    } catch (err) {
      next(err);
    }
  });

  return r;
};
