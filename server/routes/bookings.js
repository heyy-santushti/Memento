const router = require("express").Router;
const { quote, bad } = require("../services/pricing");

const SEAT = /^[A-F][1-8]$/;

module.exports = (ctx) => {
  const r = router();
  const { db } = ctx;
  r.use(ctx.auth);

  const usedReferral = (user) => db.one("bookings", (b) => b.userId === user.id && b.referral && b.status !== "cancelled");

  function referralFor(user, code) {
    if (!code) {
      // the code given at signup applies to the first referred booking automatically
      return user.referredBy && !usedReferral(user) ? db.get("users", user.referredBy) || null : null;
    }
    const owner = db.one("users", (u) => u.referralCode === String(code).trim().toUpperCase());
    if (!owner || owner.id === user.id) throw bad("That referral code is not valid for you");
    if (usedReferral(user)) {
      throw bad("You have already used a referral code");
    }
    return owner;
  }

  r.post("/quote", (req, res) => {
    const item = ctx.mustItem(req.body.itemId);
    const referrer = referralFor(req.user, req.body.referral);
    res.json(quote(item, req.body, { user: req.user, referralValid: Boolean(referrer), reward: ctx.rewardBalance(req.user.id) }));
  });

  r.get("/", (req, res) => res.json({ bookings: db.find("bookings", (b) => b.userId === req.user.id).slice().reverse() }));

  r.get("/:id", (req, res) => {
    const b = db.get("bookings", req.params.id);
    if (!b || (b.userId !== req.user.id && req.user.role !== "admin")) throw bad("Booking not found", 404);
    res.json({ booking: b });
  });

  r.post("/", async (req, res, next) => {
    try {
      const body = req.body;
      const item = ctx.mustItem(body.itemId);
      if (item.external) throw bad("Tickets for this event are sold by the organiser. Use the ticket link.");
      const today = ctx.today();
      let date = item.date || today;
      let showtime = "";
      let seats = [];

      if (item.type === "movie") {
        date = String(body.date || "");
        showtime = String(body.showtime || "");
        const maxDate = new Date(Date.parse(today) + 30 * 86400000).toISOString().slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || date > maxDate) throw bad("Choose a date in the next 30 days");
        if (!item.showtimes.includes(showtime)) throw bad("Choose a showtime");
        if (Date.parse(`${date}T${showtime}:00+05:30`) < Date.now()) throw bad("That show has already started");
        seats = [...new Set(body.seats || [])];
        if (!seats.length || !seats.every((s) => SEAT.test(s))) throw bad("Choose your seats");
        const taken = ctx.takenSeats(item.id, showtime, date);
        if (seats.some((s) => taken.includes(s))) throw bad("One of those seats was just taken. Pick another.", 409);
      } else if (item.type === "food") {
        date = today;
        if (String(body.address || "").trim().length < 8) throw bad("Enter your full delivery address");
      } else if (item.date && item.date < today && item.type !== "class") {
        throw bad("This has already taken place");
      }

      const referrer = referralFor(req.user, body.referral);
      const price = quote(item, { ...body, seats }, { user: req.user, referralValid: Boolean(referrer), reward: ctx.rewardBalance(req.user.id) });
      if (item.type !== "movie" && item.capacity != null && ctx.bookedCount(item.id) + price.quantity > item.capacity) {
        throw bad("Not enough places left", 409);
      }
      const guests = (Array.isArray(body.guests) ? body.guests : []).map((g) => String(g).trim().slice(0, 60)).filter(Boolean).slice(0, 9);

      const booking = db.insert("bookings", {
        id: "MEM-" + ctx.newId().slice(0, 8).toUpperCase(),
        userId: req.user.id, userEmail: req.user.email, itemId: item.id, type: item.type, title: item.name,
        venue: item.venue || item.location, city: item.city, date, showtime, time: showtime || item.time || "",
        seats, guests, lines: price.lines, quantity: price.quantity, total: price.total, discounts: price.discounts,
        address: item.type === "food" ? String(body.address).trim().slice(0, 200) : "",
        method: price.total === 0 ? "free" : ctx.payments.enabled ? "razorpay" : "demo",
        referral: price.discounts.some((d) => d.label === "Referral code") ? referrer.id : null,
        rewardUsed: price.discounts.find((d) => d.reward)?.amount || 0, status: "pending_payment", reminded: false, createdAt: new Date().toISOString(),
      });
      ctx.broadcastAvailability(item, booking);

      if (booking.method !== "razorpay") {
        ctx.confirm(booking, req.user);
        return res.status(201).json({ booking });
      }
      let order;
      try {
        order = await ctx.payments.createOrder(booking.total, booking.id);
      } catch (err) {
        db.update("bookings", booking.id, { status: "cancelled" });
        ctx.broadcastAvailability(item, booking);
        throw err;
      }
      db.update("bookings", booking.id, { orderId: order.id });
      res.status(201).json({ booking, order });
    } catch (err) {
      next(err);
    }
  });

  r.post("/:id/verify", (req, res) => {
    const b = db.get("bookings", req.params.id);
    if (!b || b.userId !== req.user.id || b.status !== "pending_payment") throw bad("Booking is not awaiting payment", 404);
    const { paymentId, signature } = req.body;
    if (!ctx.payments.verify(b.orderId, paymentId, signature)) throw bad("Payment verification failed");
    db.update("bookings", b.id, { paymentId });
    res.json({ booking: ctx.confirm(b, req.user) });
  });

  r.post("/:id/cancel", (req, res) => {
    const b = db.get("bookings", req.params.id);
    if (!b || b.userId !== req.user.id) throw bad("Booking not found", 404);
    if (!["confirmed", "pending_payment"].includes(b.status)) throw bad("This booking cannot be cancelled");
    if (b.type === "food" && !["placed", null, undefined].includes(b.orderStatus)) throw bad("Your order is already being prepared");
    if (b.type !== "food" && b.date < ctx.today()) throw bad("Past bookings cannot be cancelled");
    db.update("bookings", b.id, { status: "cancelled" });
    const item = ctx.findItem(b.itemId);
    if (item) ctx.broadcastAvailability(item, b);
    ctx.notifier.notify(req.user, "Booking cancelled", b.title);
    res.json({ booking: b });
  });

  return r;
};
