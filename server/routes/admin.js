const router = require("express").Router;
const multer = require("multer");
const { saveImage } = require("../services/upload");
const { bad } = require("../services/pricing");
const { PLACES } = require("../seed");

const TYPES = ["food", "movie", "event", "workshop", "class"];
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

/* Whitelist and validate what an admin may set on an item. */
function cleanItem(body, existing) {
  const text = (k, max = 200) => String(body[k] ?? existing?.[k] ?? "").trim().slice(0, max);
  const type = existing?.type || body.type;
  if (!TYPES.includes(type)) throw bad("Unknown category type");
  const item = {
    type,
    name: text("name", 100),
    category: text("category", 40),
    description: text("description", 1000),
    city: text("city"),
    location: text("location", 80),
    price: Number(body.price ?? existing?.price ?? 0),
    date: ["event", "workshop", "class"].includes(type) ? text("date", 10) || null : null,
    capacity:
      type === "food" ? null
      : type === "movie" ? existing?.capacity ?? 48
      : Math.floor(Number(body.capacity ?? existing?.capacity)) > 0 ? Math.floor(Number(body.capacity ?? existing?.capacity)) : null,
    venue: text("venue", 100),
    instructor: text("instructor", 60),
    level: text("level", 30),
    schedule: text("schedule", 60),
    artists: text("artists", 150),
  };
  if (!item.name || !item.category) throw bad("Name and category are required");
  if (!PLACES[item.city]) throw bad("Choose Chandigarh, Zirakpur or Panchkula");
  if (!Number.isFinite(item.price) || item.price < 0 || item.price > 100000) throw bad("Enter a valid price");
  if (item.date && !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) throw bad("Date must be YYYY-MM-DD");
  if (["event", "workshop", "class"].includes(type) && !item.date) throw bad("A date is required");
  if (type === "movie") {
    item.showtimes = (Array.isArray(body.showtimes) ? body.showtimes : existing?.showtimes || ["10:30", "14:00", "18:15", "21:30"]).map(String);
  }
  if (type === "food") {
    const menu = Array.isArray(body.menu) ? body.menu : existing?.menu || [];
    item.menu = menu.map((d) => ({ name: String(d.name).trim().slice(0, 60), price: Number(d.price) })).filter((d) => d.name && d.price > 0);
    if (!item.menu.length) throw bad("Add at least one menu item (Name:Price)");
    item.deliveryMinutes = Number(body.deliveryMinutes ?? existing?.deliveryMinutes ?? 30);
  }
  return item;
}

module.exports = (ctx) => {
  const r = router();
  const { db } = ctx;
  r.use(ctx.admin);

  r.get("/analytics", (req, res) => {
    const bookings = db.all("bookings");
    const confirmed = bookings.filter((b) => b.status === "confirmed");
    const group = (list, key, value) => list.reduce((m, b) => ((m[b[key]] = (m[b[key]] || 0) + value(b)), m), {});
    const titles = group(confirmed, "title", (b) => b.quantity);
    res.json({
      users: db.all("users").length,
      items: db.all("items").length,
      bookings: bookings.length,
      revenue: confirmed.reduce((n, b) => n + b.total, 0),
      byType: group(confirmed, "type", () => 1),
      revenueByType: group(confirmed, "type", (b) => b.total),
      byStatus: group(bookings, "status", () => 1),
      top: Object.entries(titles).sort((a, b) => b[1] - a[1]).slice(0, 5),
    });
  });

  r.post("/items", (req, res) => {
    const item = cleanItem(req.body);
    const [lat, lng] = Object.values(PLACES[item.city])[0];
    const id = `${item.type}-${ctx.newId().slice(0, 8)}`;
    const created = db.insert("items", {
      id, ...item, lat, lng, images: ["/img/live-event.svg"], rating: 0, popularity: 50,
      createdBy: req.user.id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    });
    res.status(201).json({ item: ctx.view(created) });
  });

  r.put("/items/:id", (req, res) => {
    const existing = db.get("items", req.params.id);
    if (!existing) throw bad("Item not found", 404);
    const item = db.update("items", existing.id, { ...cleanItem(req.body, existing), updatedAt: new Date().toISOString() });
    ctx.broadcastAvailability(item, {});
    res.json({ item: ctx.view(item) });
  });

  r.delete("/items/:id", (req, res) => {
    if (!db.remove("items", req.params.id)) throw bad("Item not found", 404);
    res.json({ ok: true });
  });

  r.post("/items/:id/image", upload.single("image"), async (req, res, next) => {
    try {
      if (!db.get("items", req.params.id)) throw bad("Item not found", 404);
      const url = await saveImage(req.file, ctx.config);
      res.json({ item: ctx.view(db.update("items", req.params.id, { images: [url] })) });
    } catch (err) {
      next(err);
    }
  });

  r.get("/users", (req, res) => res.json({ users: db.all("users").map(ctx.publicUser) }));

  function otherUser(req) {
    const user = db.get("users", req.params.id);
    if (!user) throw bad("User not found", 404);
    if (user.id === req.user.id) throw bad("You cannot do that to your own account");
    return user;
  }

  r.patch("/users/:id", (req, res) => {
    const user = otherUser(req);
    res.json({ user: ctx.publicUser(db.update("users", user.id, { blocked: Boolean(req.body.blocked) })) });
  });

  r.delete("/users/:id", (req, res) => {
    const user = otherUser(req);
    db.find("bookings", (b) => b.userId === user.id && b.status !== "cancelled").forEach((b) => db.update("bookings", b.id, { status: "cancelled" }));
    ["reviews", "notifications", "subscriptions", "outbox"].forEach((c) =>
      db.find(c, (x) => x.userId === user.id).forEach((x) => db.remove(c, x.id)),
    );
    db.remove("users", user.id);
    res.json({ ok: true });
  });

  r.get("/bookings", (req, res) => res.json({ bookings: db.all("bookings").slice().reverse() }));

  r.patch("/bookings/:id", async (req, res, next) => {
    try {
      const b = db.get("bookings", req.params.id);
      if (!b) throw bad("Booking not found", 404);
      const user = db.get("users", b.userId);
      const { action } = req.body;

      if (action === "confirm" && b.status === "pending_payment") {
        ctx.confirm(b, user);
      } else if (action === "cancel" && ["confirmed", "pending_payment"].includes(b.status)) {
        db.update("bookings", b.id, { status: "cancelled" });
        ctx.notifier.notify(user, "Booking cancelled by Memento", b.title);
      } else if (action === "refund" && ["confirmed", "cancelled"].includes(b.status) && b.total > 0) {
        db.update("bookings", b.id, { status: "refunding" });
        try {
          if (b.paymentId) await ctx.payments.refund(b.paymentId, b.total);
        } catch (err) {
          db.update("bookings", b.id, { status: "cancelled" });
          throw err;
        }
        db.update("bookings", b.id, { status: "refunded" });
        ctx.notifier.notify(user, "Refund issued", `Rs ${b.total} for ${b.title}`);
      } else {
        throw bad("That action is not possible for this booking");
      }
      const item = ctx.findItem(b.itemId);
      if (item) ctx.broadcastAvailability(item, b);
      res.json({ booking: b });
    } catch (err) {
      next(err);
    }
  });

  r.put("/content", (req, res) => {
    const banners = (req.body.banners || [])
      .map((x) => ({ title: String(x.title || "").trim().slice(0, 80), text: String(x.text || "").trim().slice(0, 160) }))
      .filter((x) => x.title)
      .slice(0, 6);
    if (!banners.length) throw bad("Keep at least one banner");
    const featured = (req.body.featured || []).filter((id) => ctx.findItem(id)).slice(0, 12);
    res.json(db.update("content", "site", { banners, featured }));
  });

  return r;
};
