import { API_URL } from "../config/env";

export function formatDate(text) {
  if (!text) return "Available daily";
  const date = new Date(text + "T12:00:00");
  if (Number.isNaN(date.getTime())) return text;
  return date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function formatPrice(price) {
  if (price === null || price === undefined) return "Price TBA";
  return price === 0 ? "Free" : `₹${price.toLocaleString("en-IN")}`;
}

export function priceLabel(item) {
  const p = formatPrice(item.price);
  if (item.type === "food" && item.price) return `${p} for one`;
  if (item.type === "class" && item.price) return `${p}/month`;
  return p;
}

export function localDate(date = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export const assetUrl = (path) => (path?.startsWith("/uploads/") ? API_URL + path : path);

/* Listings without their own picture get one of these generic photos (the same one every time). */
const STOCK = [
  "1501386761578-eac5c94b800a",
  "1492684223066-81342ee5ff30",
  "1514525253161-7a46d19cd819",
  "1524368535928-5b5e00ddc76b",
  "1540039155733-5bb30b53aa14",
  "1470229722913-7c0e2dbbafd3",
].map((id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`);

export function imageOf(item) {
  const own = item.images?.[0];
  if (own && own !== "/img/live-event.svg") return assetUrl(own);
  const hash = [...String(item.id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return STOCK[hash % STOCK.length];
}
