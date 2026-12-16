import { ALL_CITIES } from "../data/constants";
import { startOfDay } from "./format";

/* =====================================================
   SEARCH / FILTER / SORT  (pure functions)
===================================================== */

const priceMatch = {
  all: () => true,
  free: (p) => p === 0,
  u500: (p) => p != null && p > 0 && p < 500,
  "500-1000": (p) => p != null && p >= 500 && p <= 1000,
  "1000+": (p) => p != null && p > 1000,
};

function dateMatch(item, range) {
  if (range === "any" || !item.date) return true; // always-open venues stay visible
  const d = new Date(item.date);
  const today = startOfDay();
  const end = new Date(today);
  if (range === "today") end.setDate(end.getDate() + 1);
  if (range === "week") end.setDate(end.getDate() + 7);
  if (range === "month") end.setDate(end.getDate() + 31);
  return d >= today && d < end;
}

export function searchText(item) {
  return [item.title, item.type, item.city, item.venue, item.cuisine, item.genre, item.instructor, item.language, ...(item.tags || []), ...(item.artists || []), ...(item.cast || []), ...(item.menu || []).map((m) => m.name)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function filterItems(items, { q = "", type = "all", price = "all", rating = 0, date = "any", city = ALL_CITIES, sort = "popular" }) {
  const query = q.trim().toLowerCase();
  const out = items.filter(
    (i) =>
      (type === "all" || i.type === type) &&
      (city === ALL_CITIES || i.city === city) &&
      (!query || searchText(i).includes(query)) &&
      (priceMatch[price] || priceMatch.all)(i.price) &&
      i.rating >= rating &&
      dateMatch(i, date)
  );

  const dateVal = (i) => (i.date ? new Date(i.date).getTime() : Infinity);
  const sorters = {
    popular: (a, b) => b.popularity - a.popularity,
    rating: (a, b) => b.rating - a.rating,
    "price-asc": (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
    "price-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1),
    date: (a, b) => dateVal(a) - dateVal(b),
  };
  return out.sort(sorters[sort] || sorters.popular);
}
