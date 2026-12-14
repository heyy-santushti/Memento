/* INTEGRATION tests for the REST API. */
const request = require("supertest");
const crypto = require("crypto");

process.env.NODE_ENV = "test";
const baseConfig = require("../config");
const { createDb } = require("../db");
const { seed } = require("../seed");
const { createApp } = require("../app");
const { parseEvents } = require("../services/liveEvents");
const { imageExt } = require("../services/upload");

const tomorrow = () => new Date(Date.now() + 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

async function setup(overrides = {}, fetchImpl) {
  const config = { ...baseConfig, liveEventsUrl: "", sampleEvents: true, realEvents: false, adminEmail: "admin@test.dev", adminPassword: "secret123", smtpUrl: "", razorpay: {}, ...overrides };
  const db = await createDb().connect();
  await seed(db, config);
  const app = createApp({ db, config, fetchImpl });
  const api = request(app);
  const signup = async (email, extra = {}) =>
    (await api.post("/api/auth/signup").send({ name: "Test", email, password: "secret123", ...extra })).body;
  const as = (token) => ({ Authorization: `Bearer ${token}` });
  const admin = async () => (await api.post("/api/auth/login").send({ email: config.adminEmail, password: "secret123" })).body.token;
  return { api, db, signup, as, admin, ctx: app.locals.ctx };
}

test("catalogue has every category", async () => {
  const { api } = await setup();
  const { body } = await api.get("/api/items");
  const count = (type) => body.items.filter((i) => i.type === type).length;
  expect([count("food"), count("movie"), count("event"), count("workshop"), count("class")]).toEqual([9, 5, 6, 5, 6]);
});

test("signup, login and wrong password", async () => {
  const { api, signup } = await setup();
  const { user, token } = await signup("a@test.dev");
  expect(token).toBeTruthy();
  expect(user.passwordHash).toBeUndefined();
  expect((await api.post("/api/auth/signup").send({ name: "x", email: "a@test.dev", password: "secret123" })).status).toBe(409);
  expect((await api.post("/api/auth/login").send({ email: "a@test.dev", password: "nope123" })).status).toBe(401);
});

test("movie booking blocks double selling of seats", async () => {
  const { api, signup, as } = await setup();
  const a = await signup("a@test.dev");
  const b = await signup("b@test.dev");
  const order = { itemId: "movie-1", date: tomorrow(), showtime: "18:15", seats: ["A1", "A2"] };
  const first = await api.post("/api/bookings").set(as(a.token)).send(order);
  expect(first.status).toBe(201);
  expect(first.body.booking).toMatchObject({ status: "confirmed", total: 360, seats: ["A1", "A2"] });
  expect((await api.post("/api/bookings").set(as(b.token)).send(order)).status).toBe(409);
  const seats = await api.get(`/api/items/movie-1/seats?date=${order.date}&showtime=18:15`);
  expect(seats.body.taken).toEqual(["A1", "A2"]);
});

test("price is computed on the server, with group, referral and premium discounts", async () => {
  const { api, signup, as } = await setup();
  const owner = await signup("owner@test.dev");
  const friend = await signup("friend@test.dev");
  const quote = () => api.post("/api/bookings/quote").set(as(friend.token)).send({ itemId: "event-2", quantity: 5, total: 1, referral: owner.user.referralCode });
  expect((await quote()).body.total).toBe(2495 - 200 - 100);
  await api.post("/api/me/membership").set(as(friend.token)).send({});
  expect((await quote()).body.total).toBe(2495 - 250 - 200 - 100);
});

test("referrer earns a reward, which a cancellation takes back", async () => {
  const { api, signup, as } = await setup();
  const owner = await signup("owner@test.dev");
  const friend = await signup("friend@test.dev", { referral: owner.user.referralCode });
  const booking = (await api.post("/api/bookings").set(as(friend.token)).send({ itemId: "event-1", quantity: 1 })).body.booking;
  expect(booking.total).toBe(699);
  const balance = async () => (await api.get("/api/me").set(as(owner.token))).body.rewardBalance;
  expect(await balance()).toBe(100);
  await api.post(`/api/bookings/${booking.id}/cancel`).set(as(friend.token));
  expect(await balance()).toBe(0);
});

test("capacity, cancellation and availability", async () => {
  const { api, signup, as } = await setup();
  const { token } = await signup("a@test.dev");
  const book = () => api.post("/api/bookings").set(as(token)).send({ itemId: "workshop-1", quantity: 10 });
  const first = await book();
  expect(first.status).toBe(201);
  expect((await book()).status).toBe(409);
  await api.post(`/api/bookings/${first.body.booking.id}/cancel`).set(as(token));
  expect((await api.get("/api/items/workshop-1")).body.item.available).toBe(12);
});

test("food order is tracked until delivery", async () => {
  const { api, signup, as, ctx, db } = await setup();
  const { token } = await signup("a@test.dev");
  const res = await api.post("/api/bookings").set(as(token)).send({ itemId: "food-2", lines: [{ name: "Masala Dosa", qty: 2 }], address: "House 1, Sector 17" });
  expect(res.body.booking).toMatchObject({ total: 340, orderStatus: "placed" });
  ctx.tick(Date.now() + 3600000);
  expect(db.get("bookings", res.body.booking.id).orderStatus).toBe("delivered");
});

test("reviews change the rating and recommendations follow favourites", async () => {
  const { api, signup, as } = await setup();
  const { token } = await signup("a@test.dev");
  await api.post("/api/me/reviews").set(as(token)).send({ itemId: "food-1", rating: 2, comment: "ok" }).expect(201);
  await api.post("/api/me/reviews").set(as(token)).send({ itemId: "food-1", rating: 3 }).expect(200);
  expect((await api.get("/api/items/food-1")).body.item).toMatchObject({ rating: 3, reviewCount: 1 });
  const rec = await api.get("/api/recommendations?seen=class-1");
  expect(rec.body.items[0]).toMatchObject({ category: "Dancing", reason: "Because you like Dancing" });
});

test("admin routes are protected; admin can manage items, users and refunds", async () => {
  const { api, signup, as, admin } = await setup();
  const user = await signup("a@test.dev");
  await api.get("/api/admin/analytics").expect(401);
  await api.get("/api/admin/analytics").set(as(user.token)).expect(403);
  const token = await admin();

  const created = await api.post("/api/admin/items").set(as(token)).send({ type: "event", name: "New Show", category: "Music", city: "Chandigarh", price: 100, date: "2030-01-01" });
  expect(created.status).toBe(201);
  const id = created.body.item.id;
  const cafe = await api.post("/api/admin/items").set(as(token)).send({ type: "food", name: "Cafe", category: "Cafe", city: "Chandigarh", date: "2030-01-01", capacity: 30, menu: [{ name: "Tea", price: 20 }] });
  expect(cafe.body.item).toMatchObject({ date: null, capacity: null });
  await api.put(`/api/admin/items/${id}`).set(as(token)).send({ price: 200 }).expect(200);
  const booking = (await api.post("/api/bookings").set(as(user.token)).send({ itemId: id, quantity: 1 })).body.booking;
  await api.patch(`/api/admin/bookings/${booking.id}`).set(as(token)).send({ action: "refund" }).expect(200);
  expect((await api.get("/api/admin/analytics").set(as(token))).body.byStatus).toEqual({ refunded: 1 });
  await api.delete(`/api/admin/items/${id}`).set(as(token)).expect(200);

  await api.patch(`/api/admin/users/${user.user.id}`).set(as(token)).send({ blocked: true }).expect(200);
  await api.get("/api/me").set(as(user.token)).expect(401);
  await api.delete(`/api/admin/users/${user.user.id}`).set(as(token)).expect(200);
});

test("Razorpay: booking is confirmed only with a valid signature", async () => {
  const fetchImpl = jest.fn(async () => ({ ok: true, json: async () => ({ id: "order_1", amount: 79900 }) }));
  const { api, signup, as } = await setup({ razorpay: { keyId: "k", secret: "s" } }, fetchImpl);
  const { token } = await signup("a@test.dev");
  const { body } = await api.post("/api/bookings").set(as(token)).send({ itemId: "event-1", quantity: 1 });
  expect(body.booking.status).toBe("pending_payment");
  const verify = (signature) => api.post(`/api/bookings/${body.booking.id}/verify`).set(as(token)).send({ paymentId: "pay_1", signature });
  expect((await verify("wrong")).status).toBe(400);
  const good = crypto.createHmac("sha256", "s").update("order_1|pay_1").digest("hex");
  expect((await verify(good)).body.booking.status).toBe("confirmed");
});

test("real events are listed with a ticket link and cannot be booked in the app", async () => {
  const { api, signup, as } = await setup({ sampleEvents: false, realEvents: true });
  const events = (await api.get("/api/items")).body.items.filter((i) => i.type === "event");
  expect(events.every((e) => e.external && e.url.startsWith("https://"))).toBe(true);
  expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
  const { realEvents } = require("../realEvents");
  const upcoming = realEvents.find((e) => e.date >= new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }));
  if (upcoming) {
    const { token } = await signup("a@test.dev");
    const res = await api.post("/api/bookings").set(as(token)).send({ itemId: upcoming.id, quantity: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/organiser/);
  }
});

test("shared wishlist", async () => {
  const { api } = await setup();
  const share = await api.post("/api/shares").send({ ids: ["food-1", "missing"], name: "Sam" });
  const { body } = await api.get(`/api/shares/${share.body.id}`);
  expect(body.items.map((i) => i.id)).toEqual(["food-1"]);
});

test("live event parser keeps upcoming Tricity events only", () => {
  const md = ["### Jazz Night", "Jan 5, 2030", "Cafe Hall", "Chandigarh", "Entry from ₹499", "### Old Show", "Jan 5, 2020", "Chandigarh", "### Elsewhere", "Jan 5, 2030", "Delhi"].join("\n");
  expect(parseEvents(md)).toEqual([expect.objectContaining({ name: "Jazz Night", venue: "Cafe Hall", price: 499, date: "2030-01-05", category: "Nightlife" })]);
});

test("uploads are checked by file content", () => {
  expect(imageExt(Buffer.from("<svg onload=alert(1)></svg>"))).toBeNull();
  expect(imageExt(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0]))).toBe("png");
});
