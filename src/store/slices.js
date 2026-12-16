import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { SOURCE_URL } from "../data/constants";
import { parseEvents } from "../utils/eventHelpers";
import { getStoredValue } from "../utils/storage";

// Persisted collections can become stale or be edited manually; keep Redux slices array-safe.
const getStoredArray = (key) => {
  const value = getStoredValue(key, []);
  return Array.isArray(value) ? value : [];
};
import { uid } from "../utils/format";

/* =====================================================
   FAVORITES  (array of item ids)
===================================================== */
export const favoritesSlice = createSlice({
  name: "favorites",
  initialState: getStoredArray("memento_favorites"),
  reducers: {
    toggleFavorite(state, { payload: id }) {
      const i = state.indexOf(id);
      if (i === -1) state.push(id);
      else state.splice(i, 1);
    },
    clearFavorites: () => [],
  },
});

/* =====================================================
   CART  (food ordering)  [{ itemId, menuId, name, price, qty, restaurantId }]
===================================================== */
export const cartSlice = createSlice({
  name: "cart",
  initialState: getStoredArray("memento_cart"),
  reducers: {
    addToCart(state, { payload }) {
      // one restaurant at a time — switching restaurants starts a fresh cart
      if (state.length && state[0].restaurantId !== payload.restaurantId) state.length = 0;
      const line = state.find((l) => l.menuId === payload.menuId);
      if (line) line.qty += 1;
      else state.push({ ...payload, qty: 1 });
    },
    setQty(state, { payload: { menuId, qty } }) {
      const line = state.find((l) => l.menuId === menuId);
      if (!line) return;
      if (qty <= 0) state.splice(state.indexOf(line), 1);
      else line.qty = Math.min(qty, 20);
    },
    removeFromCart(state, { payload: menuId }) {
      return state.filter((l) => l.menuId !== menuId);
    },
    clearCart: () => [],
  },
});

/* =====================================================
   BOOKINGS  — confirmed / cancelled history
===================================================== */
export const bookingsSlice = createSlice({
  name: "bookings",
  initialState: getStoredArray("memento_bookings"),
  reducers: {
    addBooking: {
      reducer: (state, { payload }) => {
        state.unshift(payload);
      },
      prepare: (data) => ({
        payload: { id: "MEM-" + Date.now().toString().slice(-8), status: "confirmed", bookedAt: new Date().toISOString(), ...data },
      }),
    },
    cancelBooking(state, { payload: id }) {
      const b = state.find((x) => x.id === id);
      if (b) b.status = "cancelled";
    },
    clearBookings: () => [],
  },
});

/* =====================================================
   REVIEWS — full CRUD
===================================================== */
export const reviewsSlice = createSlice({
  name: "reviews",
  initialState: getStoredArray("memento_reviews"),
  reducers: {
    addReview: {
      reducer: (state, { payload }) => {
        state.unshift(payload);
      },
      prepare: (data) => ({ payload: { id: uid("rev"), date: new Date().toISOString(), ...data } }),
    },
    updateReview(state, { payload: { id, rating, comment } }) {
      const r = state.find((x) => x.id === id);
      if (r) {
        r.rating = rating;
        r.comment = comment;
        r.edited = true;
      }
    },
    deleteReview(state, { payload: id }) {
      return state.filter((r) => r.id !== id);
    },
    clearReviews: () => [],
  },
});

/* =====================================================
   CATALOG — async thunk with retry (loading / error)
===================================================== */
export const fetchLiveEvents = createAsyncThunk("catalog/fetchLiveEvents", async (_, { rejectWithValue }) => {
  const attempts = 3;
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      const { data } = await axios.get(SOURCE_URL, { timeout: 12000, responseType: "text" });
      const events = parseEvents(String(data));
      if (!events.length) throw new Error("No upcoming events found in the feed.");
      return events;
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 600 * (i + 1)));
    }
  }
  return rejectWithValue(lastError?.message || "Unable to load live events.");
});

export const catalogSlice = createSlice({
  name: "catalog",
  initialState: { live: [], status: "idle", error: null, updatedAt: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchLiveEvents.pending, (s) => {
      s.status = "loading";
      s.error = null;
    })
      .addCase(fetchLiveEvents.fulfilled, (s, { payload }) => {
        s.status = "succeeded";
        s.live = payload;
        s.updatedAt = Date.now();
      })
      .addCase(fetchLiveEvents.rejected, (s, { payload }) => {
        s.status = "failed";
        s.error = payload || "Unable to load live events.";
      });
  },
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;
export const { addToCart, setQty, removeFromCart, clearCart } = cartSlice.actions;
export const { addBooking, cancelBooking, clearBookings } = bookingsSlice.actions;
export const { addReview, updateReview, deleteReview, clearReviews } = reviewsSlice.actions;
