/* Shared helpers used by the routes. */
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { realEvents } = require("./realEvents");
const { bad, REFERRAL_DISCOUNT } = require("./services/pricing");

const HOLD_MS = 10 * 60 * 1000;
const ORDER_STEPS = ["placed", "preparing", "out_for_delivery", "delivered"];
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

function createContext({ db, config, hub, notifier, payments, live }) {
  const sign = (user) => jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: "7d" });

  const publicUser = (u) => {
    const { passwordHash, ...rest } = u;
    return rest;
  };

  function readUser(req) {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    if (!token) return null;
    try {
      const user = db.get("users", jwt.verify(token, config.jwtSecret).sub);
      return user && !user.blocked ? user : null;
    } catch {
      return null;
    }
  }

  const auth = (req, res, next) => {
    req.user = readUser(req);
    return req.user ? next() : res.status(401).json({ error: "Please log in" });
  };
  const admin = [auth, (req, res, next) => (req.user.role === "admin" ? next() : res.status(403).json({ error: "Admins only" }))];

  /* A booking still occupies seats if it is confirmed or waiting for payment. */
  const holds = (b) => b.status === "confirmed" || (b.status === "pending_payment" && Date.now() - Date.parse(b.createdAt) < HOLD_MS);

  const takenSeats = (itemId, showtime, date) =>
    db.find("bookings", (b) => b.itemId === itemId && b.showtime === showtime && b.date === date && holds(b)).flatMap((b) => b.seats);

  const bookedCount = (itemId) =>
    db.find("bookings", (b) => b.itemId === itemId && holds(b)).reduce((n, b) => n + b.quantity, 0);

  /* Referrer earns once a friend's referred booking is confirmed. */
  function rewardBalance(userId) {
    let balance = 0;
    for (const b of db.all("bookings")) {
      if (b.referral === userId && b.status === "confirmed") balance += REFERRAL_DISCOUNT;
      if (b.userId === userId && ["confirmed", "pending_payment"].includes(b.status)) balance -= b.rewardUsed || 0;
    }
    return Math.max(0, balance);
  }

  /* Item as the browser sees it: live rating and availability. */
  function view(item) {
    const reviews = db.find("reviews", (r) => r.itemId === item.id);
    const booked = item.type === "movie" || item.capacity == null ? 0 : bookedCount(item.id);
    const rating = reviews.length
      ? Math.round((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length) * 10) / 10
      : item.rating;
    return {
      ...item,
      rating,
      reviewCount: reviews.length,
      booked,
      available: item.capacity == null ? null : Math.max(0, item.capacity - booked),
    };
  }

  /* The checked list first, then anything new from the live feed. */
  function publicEvents() {
    const key = (e) => `${e.date}-${e.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const listed = config.realEvents ? realEvents : [];
    const seen = new Set(listed.map(key));
    return [...listed, ...live.cached().filter((e) => !seen.has(key(e)))].filter((e) => e.date >= today());
  }

  const allItems = () => [...db.all("items"), ...publicEvents()];
  const findItem = (id) => allItems().find((i) => i.id === id);
  const mustItem = (id) => {
    const item = findItem(id);
    if (!item) throw bad("Item not found", 404);
    return item;
  };

  function broadcastAvailability(item, booking) {
    if (item.type === "movie") {
      hub.send({ type: "seats", itemId: item.id, showtime: booking.showtime, date: booking.date, taken: takenSeats(item.id, booking.showtime, booking.date) });
    } else if (item.capacity != null) {
      const v = view(item);
      hub.send({ type: "capacity", itemId: item.id, available: v.available, booked: v.booked });
    }
  }

  function confirm(booking, user) {
    db.update("bookings", booking.id, { status: "confirmed", orderStatus: booking.type === "food" ? "placed" : null, confirmedAt: new Date().toISOString() });
    const summary =
      `Booking ${booking.id} confirmed: ${booking.title}\n` +
      `Date: ${booking.date}${booking.showtime ? " " + booking.showtime : ""}\n` +
      (booking.seats.length ? `Seats: ${booking.seats.join(", ")}\n` : "") +
      `Total: Rs ${booking.total}`;
    notifier.notify(user, "Booking confirmed", booking.title);
    notifier.email(user, "Your Memento receipt", summary);
    notifier.sms(user, summary);
    const item = findItem(booking.itemId);
    if (item) broadcastAvailability(item, booking);
    return booking;
  }

  /* Runs every few seconds: order tracking, expired holds, reminders. */
  function tick(now = Date.now()) {
    for (const b of db.all("bookings")) {
      if (b.status === "pending_payment" && !holds(b)) {
        db.update("bookings", b.id, { status: "cancelled" });
        const item = findItem(b.itemId);
        if (item) broadcastAvailability(item, b);
      }
      if (b.status !== "confirmed") continue;
      const user = db.get("users", b.userId);
      if (!user) continue;

      if (b.type === "food" && b.orderStatus !== "delivered") {
        const step = Math.min(3, Math.floor((now - Date.parse(b.confirmedAt)) / (config.orderStepSeconds * 1000)));
        if (step > ORDER_STEPS.indexOf(b.orderStatus)) {
          db.update("bookings", b.id, { orderStatus: ORDER_STEPS[step] });
          hub.send({ type: "order", bookingId: b.id, orderStatus: ORDER_STEPS[step] }, b.userId);
          notifier.notify(user, "Order update", `${b.title}: ${ORDER_STEPS[step].replace(/_/g, " ")}`);
        }
      }

      const hoursLeft = (Date.parse(b.date + "T23:59:00+05:30") - now) / 3600000;
      if (b.type !== "food" && !b.reminded && hoursLeft > 0 && hoursLeft <= 48) {
        db.update("bookings", b.id, { reminded: true });
        const text = `Reminder: ${b.title} on ${b.date}`;
        notifier.notify(user, "Coming up soon", text);
        notifier.email(user, "Reminder from Memento", text);
        notifier.sms(user, text);
      }
    }
  }

  return {
    db, config, hub, notifier, payments, live, sign, publicUser, readUser, auth, admin,
    takenSeats, bookedCount, rewardBalance, view, allItems, findItem, mustItem, confirm, broadcastAvailability, tick, today,
    newId: () => crypto.randomUUID(),
  };
}

module.exports = { createContext, ORDER_STEPS };
