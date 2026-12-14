const router = require("express").Router;
const { recommend } = require("../services/recommend");
const { bad, PREMIUM_PRICE } = require("../services/pricing");

module.exports = (ctx) => {
  const r = router();
  const { db } = ctx;

  r.get("/health", (req, res) => res.json({ ok: true }));

  r.get("/config", (req, res) =>
    res.json({
      payments: ctx.payments.enabled ? "razorpay" : "demo",
      razorpayKeyId: ctx.payments.keyId,
      vapidPublicKey: ctx.notifier.publicKey,
      premiumPrice: PREMIUM_PRICE,
    }),
  );

  r.get("/items", async (req, res, next) => {
    try {
      const live = await ctx.live.get({ force: req.query.refresh === "1" });
      res.set("Cache-Control", "no-cache");
      res.json({ items: ctx.allItems().map(ctx.view), live: { enabled: ctx.live.enabled, ok: live.ok, count: live.events.length } });
    } catch (err) {
      next(err);
    }
  });

  r.get("/items/:id", (req, res) => {
    const item = ctx.mustItem(req.params.id);
    const reviews = db
      .find("reviews", (x) => x.itemId === item.id)
      .map((x) => ({ ...x, userName: db.get("users", x.userId)?.name || "Member" }))
      .reverse();
    res.json({ item: ctx.view(item), reviews });
  });

  r.get("/items/:id/seats", (req, res) => {
    const item = ctx.mustItem(req.params.id);
    res.json({ taken: ctx.takenSeats(item.id, String(req.query.showtime), String(req.query.date)) });
  });

  r.get("/content", (req, res) => res.json(db.get("content", "site")));

  r.get("/recommendations", (req, res) => {
    const user = ctx.readUser(req);
    const seen = new Set(String(req.query.seen || "").split(",").filter(Boolean));
    if (user) {
      user.favorites.forEach((id) => seen.add(id));
      db.find("bookings", (b) => b.userId === user.id).forEach((b) => seen.add(b.itemId));
      db.find("reviews", (x) => x.userId === user.id && x.rating >= 4).forEach((x) => seen.add(x.itemId));
    }
    res.json({ items: recommend(ctx.allItems().map(ctx.view), [...seen]) });
  });

  r.post("/shares", (req, res) => {
    const ids = (Array.isArray(req.body.ids) ? req.body.ids : []).filter((id) => ctx.findItem(id)).slice(0, 50);
    if (!ids.length) throw bad("Add something to your wishlist first");
    const share = db.insert("shares", { id: ctx.newId().slice(0, 8), ids, name: String(req.body.name || "A friend").slice(0, 40) });
    res.status(201).json(share);
  });

  r.get("/shares/:id", (req, res) => {
    const share = db.get("shares", req.params.id);
    if (!share) throw bad("This shared list does not exist", 404);
    res.json({ name: share.name, items: share.ids.map((id) => ctx.findItem(id)).filter(Boolean).map(ctx.view) });
  });

  r.get("/stream", (req, res) => ctx.hub.add(req, res));

  return r;
};
