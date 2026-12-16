import { createSelector } from "@reduxjs/toolkit";
import { staticItems } from "../data/items";

const live = (s) => s.catalog.live;

/* static + live events merged into one catalog */
export const selectCatalog = createSelector([live], (liveEvents) => [...staticItems, ...liveEvents]);

export const selectItemById = (id) => (s) => selectCatalog(s).find((i) => i.id === id);

export const selectReviews = (s) => s.reviews;

/* average rating = base rating blended with user reviews */
export function blendRating(item, reviews) {
  const mine = reviews.filter((r) => r.itemId === item.id);
  const base = 12; // weight of the seeded rating
  const sum = item.rating * base + mine.reduce((a, r) => a + r.rating, 0);
  const count = base + mine.length;
  return { rating: Math.round((sum / count) * 10) / 10, count: mine.length };
}
