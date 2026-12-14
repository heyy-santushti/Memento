/* Build-time environment variables (see vite.config.mjs and .env.example). */
/* global __API_URL__, __GA_ID__ */
export const API_URL = (typeof __API_URL__ !== "undefined" ? __API_URL__ : "").replace(/\/$/, "");
export const GA_ID = typeof __GA_ID__ !== "undefined" ? __GA_ID__ : "";

export const CITIES = ["All Tricity", "Chandigarh", "Zirakpur", "Panchkula"];
export const DEFAULT_CITY = "Chandigarh";

export const CATEGORIES = [
  { type: "food", path: "/food", label: "Food", icon: "🍽️", title: "Food & Dining" },
  { type: "movie", path: "/movies", label: "Movies", icon: "🎬", title: "Movies & Cinema" },
  { type: "event", path: "/events", label: "Events", icon: "🎭", title: "Events & Concerts" },
  { type: "workshop", path: "/workshops", label: "Workshops", icon: "📚", title: "Workshops & Masterclasses" },
  { type: "class", path: "/classes", label: "Classes", icon: "💃", title: "Classes" },
];

export const SLIDE_IMAGES = [1, 2, 3, 4].map((n) => `/carousel/carousel-${n}.jpg`);
