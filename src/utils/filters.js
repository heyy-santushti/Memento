/* Pure functions so they are easy to unit test. */
import { localDate } from "./format";

export const PRICE_BANDS = {
  any: () => true,
  free: (p) => p === 0,
  under500: (p) => p !== null && p > 0 && p < 500,
  mid: (p) => p >= 500 && p <= 1000,
  high: (p) => p > 1000,
};

export function inDateRange(date, range, now = new Date()) {
  if (range === "any" || !date) return true; // food is available every day
  const today = localDate(now);
  if (date < today) return false;
  if (range === "today") return date === today;
  const end = new Date(now);
  if (range === "week") end.setDate(end.getDate() + 6);
  else end.setMonth(end.getMonth() + 1, 0); // last day of this month
  return date <= localDate(end);
}

/* Saturday or Sunday within the next 7 days. */
export function isThisWeekend(date, now = new Date()) {
  if (!date) return false;
  const day = new Date(date + "T12:00:00");
  const last = new Date(now);
  last.setDate(last.getDate() + 7);
  return date >= localDate(now) && date <= localDate(last) && [0, 6].includes(day.getDay());
}

export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const SORTS = {
  popular: (a, b) => b.popularity - a.popularity,
  rating: (a, b) => b.rating - a.rating,
  priceLow: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  priceHigh: (a, b) => (b.price ?? -1) - (a.price ?? -1),
  date: (a, b) => (a.date || "9999").localeCompare(b.date || "9999"),
  nearest: (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
};

export const DEFAULT_FILTERS = { type: "all", category: "all", price: "any", rating: 0, date: "any", area: "all", sort: "popular" };

export function filterItems(items, { query = "", city = "All Tricity", position = null, now = new Date(), ...rest } = {}) {
  const f = { ...DEFAULT_FILTERS, ...rest };
  const q = query.trim().toLowerCase();

  const today = localDate(now);
  return items
    // finished events cannot be booked, so they are not listed (class batches stay)
    .filter((i) => !i.date || i.type === "class" || i.date >= today)
    .filter((i) => city === "All Tricity" || i.city === city)
    .filter((i) => f.type === "all" || i.type === f.type)
    .filter((i) => f.category === "all" || i.category === f.category)
    .filter((i) => f.area === "all" || i.location === f.area)
    .filter((i) => PRICE_BANDS[f.price](i.price))
    .filter((i) => i.rating >= f.rating)
    .filter((i) => inDateRange(i.date, f.date, now))
    .filter((i) => !q || i.name.toLowerCase().includes(q))
    .map((i) => (position && i.lat ? { ...i, distance: distanceKm(position, i) } : i))
    .sort(SORTS[f.sort]);
}
