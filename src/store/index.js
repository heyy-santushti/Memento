import { configureStore } from "@reduxjs/toolkit";
import { favoritesSlice, cartSlice, bookingsSlice, reviewsSlice, catalogSlice } from "./slices";
import { saveValue } from "../utils/storage";

export const store = configureStore({
  reducer: {
    favorites: favoritesSlice.reducer,
    cart: cartSlice.reducer,
    bookings: bookingsSlice.reducer,
    reviews: reviewsSlice.reducer,
    catalog: catalogSlice.reducer,
  },
});

/* Persist user data to localStorage whenever it changes */
let prev = {};
store.subscribe(() => {
  const s = store.getState();
  ["favorites", "cart", "bookings", "reviews"].forEach((k) => {
    if (prev[k] !== s[k]) {
      saveValue(`memento_${k}`, s[k]);
      prev[k] = s[k];
    }
  });
});
