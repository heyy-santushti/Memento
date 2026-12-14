# Concept checklist

Status: **Done** = chalta hai. **Keys** = code hai, real service ki key chahiye (bina key demo).

## Course concepts

| Concept | Kahan |
|---|---|
| Unit tests | `src/__tests__/utils.test.js` |
| Integration tests | `src/__tests__/app.test.jsx`, `server/__tests__/api.test.js` |
| UI tests (RTL) | `src/__tests__/components.test.jsx` |
| Memoization | `ItemCard`, `FilterBar`, `Calendar`, `StatCard` (memo); `useMemo`, `useCallback`, `useDeferredValue` |
| Lazy loading | `React.lazy` pages (`App.jsx`), `loading="lazy"` images, Razorpay script on demand |
| Code splitting | Per page chunks + React vendor chunk (`vite.config.mjs`) |
| Component re-renders | `docs/RERENDERS.md`, Profiler test |
| Production best practices | Error boundary, server validation, rate limit, security headers, lint, CI |
| Mini project: tested dashboard set | `src/components/dashboard/` |
| Build and deployment | `npm run build`, `render.yaml`, `vercel.json`, `netlify.toml`, CI workflow |
| Env vars and production config | `.env.example`, `server/config.js`, `src/config/env.js` |
| Capstone plan, code review, debugging | `docs/CAPSTONE.md`, `docs/CODE_REVIEW.md` |

## Round 1

Sab **Done**: header categories, hamburger menu, footer (About, Contact, Social), breadcrumbs, hero + search +
quick links, featured cards, category showcase, trending, 5 category pages, 5 card types, search,
category tabs, hover effects, active states, scroll fade-in, static seed data (`server/seed.js`), responsive.

## Round 2

Sab **Done**: wishlist, ratings, reviews, booking history, food cart and checkout, movie seats and showtimes,
event/workshop/class registration, detail pages + quick-view modal, menu, hours, cast, trailer, line-up, FAQ,
syllabus, materials, bio, curriculum, filters (type, category, price, rating, date, area) and sort,
dashboard (profile, avatar, wishlist, bookings, reviews, settings), toasts, skeletons, modals,
dark/light mode, progress steps, localStorage (wishlist, cart, city, theme, login token).

Note: Round 3 ke mutabik reviews aur bookings ab database me hain, localStorage me nahi.

## Round 3

| Feature | Status |
|---|---|
| REST API with CRUD | Done |
| Login/Signup with JWT | Done (apna auth; Firebase/Auth0 nahi) |
| Database | Done (JSON file); MongoDB **Keys** |
| File upload | Done (local); Cloudinary **Keys** |
| Live order tracking | Done (status timer se chalta hai, asli delivery rider nahi) |
| Live seat map, class capacity | Done (Server-Sent Events) |
| Push notifications | Done in production build; browser permission chahiye |
| Payment gateway | Razorpay **Keys** (Stripe nahi; spec me "Razorpay/Stripe") |
| QR tickets | Done (entry par scan karne wali app nahi hai) |
| Email confirmation, SMS/email reminders | **Keys** (bina key outbox) |
| Calendar sync | Done (Google Calendar link + .ics) |
| Admin: items, users, bookings, analytics, content | Done |
| AI recommendations | Done as rule-based scoring (koi ML model nahi) |
| Location based | Done (Nearest to me; coordinates area level ke) |
| Social sharing, wishlist sharing | Done (Instagram: share sheet ya copy link) |
| Group booking, membership, referral | Done |
| Lazy loading, caching, PWA | Done |
| Accessibility | ARIA labels, keyboard, focus trap, skip link (formal audit nahi hua) |
| SEO | Meta tags, per page title, sitemap, robots (server rendering nahi) |
| Google Analytics | **Keys** |
