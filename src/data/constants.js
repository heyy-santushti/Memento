/* =====================================================
   MEMENTO CONFIG  (ES module exports)
===================================================== */

export const cities = ["Chandigarh", "Zirakpur", "Panchkula"];
export const ALL_CITIES = "All Tricity";
export const DEFAULT_CITY = ALL_CITIES;

export const SOURCE_URL = "https://r.jina.ai/https://thestagetime.com/events";

export const CATEGORIES = [
  { slug: "food", type: "food", label: "Restaurants & Dining", short: "Restaurants", emoji: "🍽️", color: "#f0803c", blurb: "Reserve tables at top restaurants, cafés and dining spots." },
  { slug: "movies", type: "movie", label: "Movies & Cinema", short: "Movies", emoji: "🎬", color: "#8b5cf6", blurb: "Now showing in theatres near you." },
  { slug: "events", type: "event", label: "Events & Concerts", short: "Events", emoji: "🎭", color: "#e5484d", blurb: "Concerts, comedy nights and live shows." },
  { slug: "workshops", type: "workshop", label: "Workshops & Experiences", short: "Experiences", emoji: "📚", color: "#14919b", blurb: "Hands-on masterclasses and creative experiences." },
  { slug: "classes", type: "class", label: "Classes & Activities", short: "Classes", emoji: "💃", color: "#3aa76d", blurb: "Dance, poetry, yoga and weekly activities." },
];

export const categoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
export const categoryByType = (type) => CATEGORIES.find((c) => c.type === type);

export const carouselSlides = [
  {
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=2000&q=80",
    title: "Make tonight memorable.",
    text: "Music, comedy, culture and unforgettable nights across the Tricity.",
  },
  {
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=80",
    title: "Taste the city.",
    text: "From rooftop cafés to legendary dhabas — book a table in seconds.",
  },
  {
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=2000&q=80",
    title: "Lights. Camera. Seats.",
    text: "Pick your showtime, choose your seats, grab the popcorn.",
  },
  {
    image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=2000&q=80",
    title: "Learn. Move. Create.",
    text: "Workshops, masterclasses and weekly classes — dance, poetry, yoga & more.",
  },
];

export const PRICE_FILTERS = [
  { value: "all", label: "Any price" },
  { value: "free", label: "Free" },
  { value: "u500", label: "Under ₹500" },
  { value: "500-1000", label: "₹500 – ₹1000" },
  { value: "1000+", label: "₹1000+" },
];

export const RATING_FILTERS = [
  { value: 0, label: "Any rating" },
  { value: 3, label: "3+ ★" },
  { value: 4, label: "4+ ★" },
  { value: 4.5, label: "4.5+ ★" },
];

export const DATE_FILTERS = [
  { value: "any", label: "Any date" },
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
];

export const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Top rated" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "date", label: "Soonest first" },
];

export const fallbackImages = [
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80",
];
