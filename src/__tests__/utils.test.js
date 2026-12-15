/* UNIT tests: pure functions. */
import { filterItems, inDateRange, isThisWeekend, distanceKm } from "../utils/filters";
import { validatePayment } from "../utils/validate";
import { formatPrice } from "../utils/format";
import { googleCalendarUrl, icsText } from "../utils/calendar";

const now = new Date("2026-03-10T12:00:00"); // a Tuesday
const item = (over) => ({ id: "a", type: "event", name: "Alpha", category: "Music", city: "Chandigarh", location: "Sector 17", price: 400, rating: 4, popularity: 1, date: "2026-03-12", ...over });
const items = [item(), item({ id: "b", name: "Beta", price: 0, rating: 4.8, city: "Panchkula", popularity: 5 }), item({ id: "c", name: "Gamma", price: 1500, date: "2026-04-20" }), item({ id: "old", date: "2026-03-01" })];
const ids = (options) => filterItems(items, { now, ...options }).map((i) => i.id);

test("hides finished events and sorts by popularity", () => expect(ids({})).toEqual(["b", "a", "c"]));
test("searches by name, ignoring case", () => expect(ids({ query: " ALP " })).toEqual(["a"]));
test.each([["free", ["b"]], ["under500", ["a"]], ["high", ["c"]]])("price band %s", (price, expected) => expect(ids({ price })).toEqual(expected));
test("rating, city and date filters", () => {
  expect(ids({ rating: 4.5 })).toEqual(["b"]);
  expect(ids({ city: "Panchkula" })).toEqual(["b"]);
  expect(ids({ date: "week" })).toEqual(["b", "a"]);
});
test("sorts by price and by distance", () => {
  expect(ids({ sort: "priceHigh" })).toEqual(["c", "a", "b"]);
  const near = filterItems([item({ id: "far", lat: 31, lng: 77 }), item({ id: "near", lat: 30.1, lng: 76 })], { now, sort: "nearest", position: { lat: 30, lng: 76 } });
  expect(near.map((i) => i.id)).toEqual(["near", "far"]);
});
test("date helpers", () => {
  expect(inDateRange("2026-03-10", "today", now)).toBe(true);
  expect(inDateRange("2026-03-31", "month", now)).toBe(true);
  expect(inDateRange("2026-04-01", "month", now)).toBe(false);
  expect(isThisWeekend("2026-03-14", now)).toBe(true);
  expect(isThisWeekend("2026-03-21", now)).toBe(false);
  expect(distanceKm({ lat: 30, lng: 76 }, { lat: 30, lng: 76 })).toBe(0);
});
test("payment form validation", () => {
  const card = { cardName: "A", cardNumber: "4111111111111111", expiry: "12/30", cvv: "123" };
  expect(validatePayment("card", card, now)).toBe("");
  expect(validatePayment("card", { ...card, cardNumber: "12" }, now)).toMatch(/16-digit/);
  expect(validatePayment("card", { ...card, expiry: "13/30" }, now)).toMatch(/MM\/YY/);
  expect(validatePayment("card", { ...card, expiry: "01/20" }, now)).toMatch(/expired/);
  expect(validatePayment("upi", { upiId: "me@upi" }, now)).toBe("");
  expect(validatePayment("upi", { upiId: "me" }, now)).toMatch(/UPI/);
});
test("price formatting keeps unknown different from free", () => {
  expect(formatPrice(null)).toBe("Price TBA");
  expect(formatPrice(0)).toBe("Free");
  expect(formatPrice(1500)).toBe("₹1,500");
});
test("calendar export uses India time", () => {
  const booking = { id: "MEM-1", title: "Show, live", venue: "Hall", city: "Chandigarh", date: "2026-03-12", time: "19:00" };
  expect(googleCalendarUrl(booking)).toContain("dates=20260312T133000Z%2F20260312T153000Z");
  expect(icsText(booking)).toContain("SUMMARY:Show\\, live");
});
