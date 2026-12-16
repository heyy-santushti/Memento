/* =====================================================
   STATIC CATALOG  — Round 1 "hardcoded" data
   Dates are generated relative to today so the
   "Today / This week / This month" filters always work.
===================================================== */

const U = (id, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

function inDays(n, hour = 19, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

const showtimeTemplates = ["10:30 AM", "1:15 PM", "4:00 PM", "7:15 PM", "10:00 PM"];

/* ---------- RESTAURANTS & DINING (16) ---------- */
const food = [
  { id: "f1", title: "Tandoori Tales", cuisine: "North Indian", city: "Chandigarh", venue: "Sector 17 Plaza", rating: 4.6, price: 900, delivery: 35, popularity: 96, veg: false, image: U("photo-1517248135467-4c7edcad34c4"), tags: ["kebabs", "family", "late night"], hours: "12:00 PM – 11:30 PM",
    description: "Charcoal-fired kebabs, buttery dal makhani and the city's most-loved butter naan — served in a warm, brick-walled dining room.",
    reservationPricing: { model: "flat", rate: 99, label: "Table Reservation Fee", deposit: false },
    menu: [["Paneer Tikka Platter", 349, true], ["Murg Malai Tikka", 399, false], ["Dal Makhani", 289, true], ["Butter Naan (2)", 99, true]] },
  { id: "f2", title: "Pizzeria Fiamma", cuisine: "Italian", city: "Zirakpur", venue: "VIP Road", rating: 4.4, price: 1100, delivery: 40, popularity: 88, veg: true, image: U("photo-1565299624946-b28f40a0ae38"), tags: ["wood-fired", "date night"], hours: "11:30 AM – 11:00 PM",
    description: "Neapolitan pizzas baked in 90 seconds in a wood-fired oven, plus fresh pasta made in-house every morning.",
    reservationPricing: { model: "per_person", rate: 50, label: "Table Reservation Deposit", deposit: true },
    menu: [["Margherita DOP", 399, true], ["Truffle Mushroom Pizza", 549, true], ["Penne Arrabbiata", 369, true], ["Tiramisu", 249, true]] },
  { id: "f3", title: "The Daily Grind Café", cuisine: "Café", city: "Chandigarh", venue: "Sector 8 Market", rating: 4.5, price: 600, delivery: 25, popularity: 91, veg: true, image: U("photo-1554118811-1e0d58224f24"), tags: ["coffee", "work-friendly", "brunch"], hours: "8:00 AM – 10:30 PM",
    description: "Specialty single-origin coffee, all-day brunch and a quiet corner for your laptop. Free refills on filter coffee.",
    reservationPricing: { model: "free", rate: 0, label: "Free Table Reservation", deposit: false },
    menu: [["Flat White", 189, true], ["Avocado Sourdough", 329, true], ["Blueberry Pancakes", 299, true], ["Cold Brew", 219, true]] },
  { id: "f4", title: "Punjabi Rasoi Dhaba", cuisine: "Punjabi", city: "Panchkula", venue: "Sector 5 Highway", rating: 4.7, price: 700, delivery: 30, popularity: 99, veg: false, image: U("photo-1504674900247-0877df9cc836"), tags: ["dhaba", "thali", "authentic"], hours: "10:00 AM – 12:00 AM",
    description: "Slow-cooked sarson da saag, amritsari kulchas and lassi in steel glasses. The dhaba experience, without the dust.",
    reservationPricing: { model: "free", rate: 0, label: "Free Table Reservation", deposit: false },
    menu: [["Sarson da Saag + Makki Roti", 299, true], ["Amritsari Kulcha", 189, true], ["Butter Chicken", 429, false], ["Sweet Lassi", 109, true]] },
  { id: "f5", title: "Sushi Zen", cuisine: "Japanese", city: "Chandigarh", venue: "Elante Mall", rating: 4.3, price: 1800, delivery: 45, popularity: 72, veg: false, image: U("photo-1579871494447-9811cf80d66c"), tags: ["sushi", "premium"], hours: "12:00 PM – 10:30 PM",
    description: "Hand-rolled maki, silky sashimi and warm ramen bowls from a Kyoto-trained chef.",
    reservationPricing: { model: "per_person", rate: 100, label: "Dining Table Deposit", deposit: true },
    menu: [["Salmon Nigiri (4)", 599, false], ["Veg Avocado Maki", 449, true], ["Tonkotsu Ramen", 549, false], ["Matcha Mochi", 249, true]] },
  { id: "f6", title: "Green Bowl Kitchen", cuisine: "Healthy", city: "Zirakpur", venue: "Baltana Road", rating: 4.2, price: 500, delivery: 20, popularity: 66, veg: true, image: U("photo-1546069901-ba9599a7e63c"), tags: ["salads", "vegan", "light"], hours: "9:00 AM – 9:30 PM",
    description: "Build-your-own grain bowls, cold-pressed juices and protein smoothies. Everything vegan-friendly.",
    reservationPricing: { model: "free", rate: 0, label: "Free Table Reservation", deposit: false },
    menu: [["Quinoa Power Bowl", 289, true], ["Hummus Wrap", 229, true], ["Green Detox Juice", 149, true], ["Protein Smoothie", 199, true]] },
  { id: "f7", title: "Burger Barn", cuisine: "American", city: "Panchkula", venue: "Sector 11 Food Court", rating: 4.1, price: 450, delivery: 28, popularity: 79, veg: false, image: U("photo-1568901346375-23c9450c58cd"), tags: ["burgers", "fries", "student pick"], hours: "11:00 AM – 1:00 AM",
    description: "Smashed-patty burgers, loaded fries and thick shakes. Unapologetically messy.",
    reservationPricing: { model: "flat", rate: 99, label: "Table Reservation Fee", deposit: false },
    menu: [["Classic Smash Burger", 229, false], ["Crispy Paneer Burger", 199, true], ["Loaded Cheese Fries", 169, true], ["Oreo Shake", 179, true]] },
  { id: "f8", title: "Dosa Junction", cuisine: "South Indian", city: "Chandigarh", venue: "Sector 35-C", rating: 4.5, price: 350, delivery: 22, popularity: 84, veg: true, image: U("photo-1589301760014-d929f3979dbc"), tags: ["dosa", "filter coffee", "breakfast"], hours: "7:00 AM – 10:00 PM",
    description: "Crisp ghee roast dosas, fluffy idlis and a sambar that people drive across sectors for.",
    reservationPricing: { model: "free", rate: 0, label: "Free Table Reservation", deposit: false },
    menu: [["Ghee Roast Dosa", 149, true], ["Mini Idli Sambar", 119, true], ["Rava Masala Dosa", 159, true], ["Filter Coffee", 59, true]] },
  { id: "f9", title: "Chaat Gali", cuisine: "Street Food", city: "Zirakpur", venue: "Peermuchalla Chowk", rating: 4.4, price: 250, delivery: 18, popularity: 93, veg: true, image: U("photo-1601050690597-df0568f70950"), tags: ["chaat", "golgappa", "cheap eats"], hours: "4:00 PM – 11:00 PM",
    description: "Papdi chaat, dahi bhalla and six flavours of golgappa water. Evening-only, always crowded.",
    reservationPricing: { model: "free", rate: 0, label: "Free Table Reservation", deposit: false },
    menu: [["Papdi Chaat", 99, true], ["Golgappa (8)", 69, true], ["Aloo Tikki", 89, true], ["Kulfi Falooda", 129, true]] },
  { id: "f10", title: "Sweet Tooth Patisserie", cuisine: "Desserts", city: "Panchkula", venue: "Sector 9 Market", rating: 4.8, price: 650, delivery: 30, popularity: 82, veg: true, image: U("photo-1488477181946-6428a0291777"), tags: ["cakes", "eggless", "gifting"], hours: "10:00 AM – 10:00 PM",
    description: "French-style pastries, eggless celebration cakes and the Tricity's best hot chocolate.",
    reservationPricing: { model: "flat", rate: 149, label: "High-Tea Table Reservation", deposit: false },
    menu: [["Hazelnut Praline Pastry", 179, true], ["Eggless Red Velvet Slice", 159, true], ["Almond Croissant", 149, true], ["Belgian Hot Chocolate", 199, true]] },
  { id: "f11", title: "The Olive Grove", cuisine: "Mediterranean", city: "Chandigarh", venue: "Sector 26 Inner Market", rating: 4.6, price: 1400, delivery: 35, popularity: 89, veg: false, image: U("photo-1544025162-d76694265947"), tags: ["mediterranean", "wine", "outdoor"], hours: "12:00 PM – 11:00 PM",
    description: "Sun-drenched Mediterranean mezze, wood-fired seafood skewers and olive-oil cake in an open garden courtyard.",
    reservationPricing: { model: "per_person", rate: 75, label: "Courtyard Table Deposit", deposit: true },
    menu: [["Greek Mezze Board", 449, true], ["Grilled Sea Bass", 649, false], ["Herb Roasted Chicken", 529, false], ["Baklava with Fig Gelato", 299, true]] },
  { id: "f12", title: "Barbeque Central", cuisine: "Barbeque & Grills", city: "Panchkula", venue: "Sector 20 Market", rating: 4.5, price: 1200, delivery: 40, popularity: 94, veg: false, image: U("photo-1555396273-367ea4eb4db5"), tags: ["buffet", "live grill", "family"], hours: "11:30 AM – 11:30 PM",
    description: "Interactive table-top live grills featuring marinated skewers, unlimited main buffet courses and artisanal dessert dips.",
    reservationPricing: { model: "flat", rate: 199, label: "Live Grill Table Deposit", deposit: true },
    menu: [["Smoky Cottage Cheese Skewers", 399, true], ["Peri Peri Chicken Tangdi", 459, false], ["Mutton Galouti Kebab", 499, false], ["Gulab Jamun with Rabri", 189, true]] },
  { id: "f13", title: "Spice Symphony", cuisine: "Coastal & Seafood", city: "Zirakpur", venue: "Ambala Highway", rating: 4.4, price: 1000, delivery: 30, popularity: 81, veg: false, image: U("photo-1552611052-33e04de081de"), tags: ["coastal", "curry", "spicy"], hours: "12:30 PM – 11:00 PM",
    description: "Mangalorean ghee roasts, Goan prawn curries and flaky appams simmered with fresh ground spices and coconut milk.",
    reservationPricing: { model: "per_person", rate: 60, label: "Dining Reservation Fee", deposit: false },
    menu: [["Mangalore Ghee Roast Paneer", 369, true], ["Prawn Masala Fry", 549, false], ["Malabar Fish Curry", 489, false], ["Neer Dosa (3)", 129, true]] },
  { id: "f14", title: "Chai & Chutney Courtyard", cuisine: "Breakfast & Café", city: "Chandigarh", venue: "Sector 35-B", rating: 4.7, price: 400, delivery: 20, popularity: 86, veg: true, image: U("photo-1511920170033-f8396924c348"), tags: ["chai", "nashta", "open air"], hours: "7:30 AM – 9:30 PM",
    description: "Kadak adrak chai in clay kulhads, hot paranthas and homemade pickles served under ancient banyan trees.",
    reservationPricing: { model: "free", rate: 0, label: "Free Table Reservation", deposit: false },
    menu: [["Kulhad Ginger Chai", 69, true], ["Aloo Pyaaz Parantha Thali", 169, true], ["Bun Maska with Jam", 89, true], ["Paneer Pakora Platter", 199, true]] },
  { id: "f15", title: "Dim Sum Dynasty", cuisine: "Pan-Asian", city: "Panchkula", venue: "Sector 14 Boulevard", rating: 4.5, price: 1300, delivery: 35, popularity: 85, veg: false, image: U("photo-1498654896293-37aacf113fd9"), tags: ["dim sum", "asian", "cocktails"], hours: "12:00 PM – 11:00 PM",
    description: "Steaming crystal dumplings, fiery Sichuan noodles and bao buns crafted by dim sum masters in a modern bamboo setting.",
    reservationPricing: { model: "flat", rate: 120, label: "Table Reservation Fee", deposit: false },
    menu: [["Truffle Edamame Dumplings", 389, true], ["Chicken Siu Mai", 429, false], ["Dan Dan Noodles", 369, false], ["Crispy Lotus Stem", 289, true]] },
  { id: "f16", title: "Brew & Bite Bistro", cuisine: "Gastropub", city: "Zirakpur", venue: "VIP Road Galleria", rating: 4.3, price: 1500, delivery: 45, popularity: 87, veg: false, image: U("photo-1514933651103-005eec06c04b"), tags: ["craft beer", "rooftop", "live sports"], hours: "1:00 PM – 12:30 AM",
    description: "Rooftop bistro with craft draughts, stone-baked flatbreads and loaded sliders overlooking the evening city lights.",
    reservationPricing: { model: "per_person", rate: 50, label: "Weekend Table Deposit", deposit: true },
    menu: [["Truffle Fries & Dips", 249, true], ["Pulled Chicken Sliders", 389, false], ["Four Cheese Flatbread", 449, true], ["Craft Beer Tasting Flight", 499, false]] },
].map((f) => {
  const resLabel = !f.reservationPricing || f.reservationPricing.model === "free"
    ? "Free table reservation"
    : f.reservationPricing.model === "flat"
    ? `₹${f.reservationPricing.rate} flat table fee`
    : `₹${f.reservationPricing.rate}/guest deposit`;
  return {
    ...f,
    type: "food",
    date: null,
    priceLabel: `₹${f.price} for two`,
    reservationPricing: f.reservationPricing || { model: "free", rate: 0, label: "Free Table Reservation", deposit: false },
    menu: f.menu.map(([name, price, veg], i) => ({ id: `${f.id}-m${i}`, name, price, veg })),
    facts: [["Cuisine", f.cuisine], ["Reservation", resLabel], ["Hours", f.hours], ["Type", f.veg ? "Pure veg" : "Veg & Non-veg"]],
  };
});

/* ---------- MOVIES (6) ---------- */
const movies = [
  { id: "m1", title: "Midnight Express", genre: "Thriller", language: "Hindi", duration: "2h 18m", cert: "UA", rating: 4.5, price: 280, popularity: 98, city: "Chandigarh", venue: "PVR Elante, Industrial Area", image: U("photo-1536440136628-849c177e76a1"), cast: ["Aarav Kapoor", "Meera Sethi", "Dev Anand Jr."], tags: ["thriller", "blockbuster"],
    description: "A late-night train, a missing briefcase and eleven strangers who all have something to hide. A slick, edge-of-seat thriller shot entirely on moving trains." },
  { id: "m2", title: "Monsoon Melodies", genre: "Romance", language: "Hindi", duration: "2h 05m", cert: "U", rating: 4.2, price: 250, popularity: 81, city: "Panchkula", venue: "Cinepolis, Sector 5", image: U("photo-1485846234645-a62644f84728"), cast: ["Ishaan Verma", "Tara Bhalla"], tags: ["romance", "music"],
    description: "Two musicians meet during a Himalayan rainstorm and spend one unforgettable week writing the album of their lives." },
  { id: "m3", title: "Galaxy Runners", genre: "Sci-Fi", language: "English", duration: "2h 32m", cert: "UA", rating: 4.7, price: 420, popularity: 95, city: "Zirakpur", venue: "Wave Cinemas, VIP Road", image: U("photo-1440404653325-ab127d49abc1"), cast: ["Liam Hart", "Zoe Okafor", "Kenji Mori"], tags: ["imax", "sci-fi", "action"],
    description: "A ragtag crew of cargo pilots races across three solar systems to deliver one package that could end a war. Best seen in IMAX." },
  { id: "m4", title: "Laughter Lane", genre: "Comedy", language: "Punjabi", duration: "2h 02m", cert: "U", rating: 4.3, price: 220, popularity: 90, city: "Chandigarh", venue: "Carnival Cinemas, Sector 34", image: U("photo-1478720568477-152d9b164e26"), cast: ["Gippy Sandhu", "Neha Bajwa", "Karamjit Anmol"], tags: ["comedy", "family"],
    description: "A wedding planner, a runaway groom and a buffalo named Bollywood. The funniest Punjabi family comedy this year." },
  { id: "m5", title: "The Last Lighthouse", genre: "Drama", language: "English", duration: "1h 56m", cert: "A", rating: 4.0, price: 300, popularity: 62, city: "Panchkula", venue: "PVR Panchkula, Sector 14", image: U("photo-1594909122845-11baa439b7bf"), cast: ["Helen Marsh", "Tom Reyes"], tags: ["indie", "award-winner"],
    description: "A retired keeper and a stranded sailor share a stormy winter on a remote island. Quiet, devastating, beautiful." },
  { id: "m6", title: "Dragon's Ember", genre: "Animation", language: "English", duration: "1h 48m", cert: "U", rating: 4.6, price: 320, popularity: 87, city: "Zirakpur", venue: "Wave Cinemas, VIP Road", image: U("photo-1535016120720-40c646be5580"), cast: ["Voices: Priya Nair", "Sam Rowe"], tags: ["kids", "animation", "3d"],
    description: "A tiny dragon who can't breathe fire joins a band of misfit knights to save her valley. Family fun in 3D." },
].map((m, i) => ({
  ...m,
  type: "movie",
  date: inDays(0, 10 + (i % 4) * 3),
  priceLabel: `₹${m.price} onwards`,
  showtimes: showtimeTemplates.slice(i % 2, (i % 2) + 4),
  facts: [["Genre", m.genre], ["Language", m.language], ["Runtime", m.duration], ["Certificate", m.cert]],
}));

/* ---------- EVENTS (6) ---------- */
const events = [
  { id: "e1", title: "Sufi Nights with Rahat & Co.", artists: ["Rahat Ali Khan Ensemble"], city: "Chandigarh", venue: "Tagore Theatre, Sector 18", rating: 4.8, price: 1499, day: 3, popularity: 97, image: U("photo-1501386761578-eac5c94b800a"), tags: ["sufi", "live music"],
    description: "An evening of soul-stirring qawwali under the stars, performed by a 12-piece ensemble. Cushion seating and chai included.", faq: [["Is there parking?", "Yes — free parking for ticket holders at Sector 18 lot B."], ["Can I carry a camera?", "Phones are fine. Professional cameras need prior approval."]] },
  { id: "e2", title: "Stand-Up Saturday", artists: ["Zakir K.", "Anubhav B.", "Rohan J."], city: "Zirakpur", venue: "The Laugh Factory, VIP Road", rating: 4.5, price: 799, day: 5, popularity: 92, image: U("photo-1527224538127-2104bb71c51b"), tags: ["comedy"],
    description: "Three of India's funniest comics, one stage, two hours of zero filters. 16+ only.", faq: [["Age limit?", "16 years and above."], ["Is food served?", "Yes, a bar-bites menu is available."]] },
  { id: "e3", title: "Tricity Indie Music Fest", artists: ["The Local Train", "Parvaaz", "Lifafa"], city: "Panchkula", venue: "Parade Ground, Sector 5", rating: 4.7, price: 1999, day: 12, popularity: 99, image: U("photo-1470229722913-7c0e2dbbafd3"), tags: ["festival", "indie", "outdoor"],
    description: "Two stages, ten bands, one very loud Saturday. Food trucks, flea market and a silent disco after midnight.", faq: [["Can I re-enter?", "Yes, with the wristband."], ["Kids allowed?", "Under-12s enter free with an adult."]] },
  { id: "e4", title: "Open Mic: Poetry & Pakoras", artists: ["Host: Simran Kaur"], city: "Chandigarh", venue: "Alliance Française, Sector 36", rating: 4.4, price: 0, day: 0, popularity: 68, image: U("photo-1475721027785-f74eccf877e2"), tags: ["poetry", "free", "open mic"],
    description: "Bring a poem, a story or just your ears. Free entry, free pakoras (while they last).", faq: [["Can I perform?", "Yes! Sign up at the door from 6 PM."]] },
  { id: "e5", title: "Neon Nights — DJ Aqeel Live", artists: ["DJ Aqeel", "Opening: Kavya"], city: "Zirakpur", venue: "Skybar, Ozone Plaza", rating: 4.1, price: 1200, day: 6, popularity: 85, image: U("photo-1514525253161-7a46d19cd819"), tags: ["nightlife", "edm"],
    description: "Rooftop EDM night with the city skyline as your backdrop. Smart casuals, 21+.", faq: [["Dress code?", "Smart casuals. No sandals or shorts."]] },
  { id: "e6", title: "Heritage Walk & Folk Evening", artists: ["Malwa Folk Collective"], city: "Panchkula", venue: "Morni Hills Amphitheatre", rating: 4.6, price: 450, day: 20, popularity: 70, image: U("photo-1492684223066-81342ee5ff30"), tags: ["culture", "folk", "family"],
    description: "A guided sunset walk through Morni's old fort followed by a bonfire folk-music evening.", faq: [["What should I wear?", "Comfortable shoes and a light jacket."]] },
].map((e) => ({
  ...e,
  type: "event",
  date: inDays(e.day, 19),
  priceLabel: e.price === 0 ? "Free entry" : `₹${e.price}`,
  lineup: e.artists,
  facts: [["Artists", e.artists.join(", ")], ["Venue", e.venue], ["Entry", e.price === 0 ? "Free" : `From ₹${e.price}`]],
}));

/* ---------- WORKSHOPS (6) ---------- */
const workshops = [
  { id: "w1", title: "Wheel-Throwing Pottery Masterclass", instructor: "Nandini Rao", level: "Beginner", city: "Chandigarh", venue: "Studio Mitti, Sector 21", rating: 4.9, price: 1800, day: 4, duration: "4 hours", popularity: 90, image: U("photo-1565193566173-7a0ee3dbe261"), tags: ["pottery", "hands-on"], syllabus: ["Centering clay", "Pulling walls", "Shaping bowls & mugs", "Trimming & glazing basics"], materials: ["Clay (2 kg)", "Apron", "Tools kit", "Glazed pieces delivered in 2 weeks"], bio: "Nandini is a ceramic artist with 12 years of studio practice and exhibitions in Delhi and Jaipur.",
    description: "Get your hands dirty and make two pieces on the wheel. No experience needed." },
  { id: "w2", title: "Smartphone Photography Bootcamp", instructor: "Karan Mehta", level: "Beginner", city: "Zirakpur", venue: "Creative Hub, VIP Road", rating: 4.5, price: 999, day: 2, duration: "3 hours", popularity: 83, image: U("photo-1452587925148-ce544e77e70d"), tags: ["photography", "mobile"], syllabus: ["Light & composition", "Portrait mode secrets", "Night shots", "Editing in Lightroom Mobile"], materials: ["Your smartphone", "Printed cheat-sheet", "Preset pack"], bio: "Karan is a travel photographer whose work has appeared in Lonely Planet India.",
    description: "Take stunning photos with the phone already in your pocket." },
  { id: "w3", title: "Creative Writing: Find Your Voice", instructor: "Dr. Anita Bedi", level: "All levels", city: "Chandigarh", venue: "Kitaab Ghar, Sector 17", rating: 4.7, price: 600, day: 9, duration: "2.5 hours", popularity: 71, image: U("photo-1455390582262-044cdead277a"), tags: ["writing", "poetry"], syllabus: ["Daily writing habits", "Show don't tell", "Dialogue that sings", "Peer feedback circle"], materials: ["Notebook & pen", "Reading list"], bio: "Award-winning author of three poetry collections and a former literature professor.",
    description: "A warm, judgment-free session to unlock the writer in you." },
  { id: "w4", title: "Intro to React for Beginners", instructor: "Simrat Gill", level: "Intermediate", city: "Panchkula", venue: "CodeLab, Sector 8", rating: 4.8, price: 1500, day: 7, duration: "6 hours", popularity: 88, image: U("photo-1633356122544-f134324a6cee"), tags: ["coding", "react", "tech"], syllabus: ["Components & props", "State with hooks", "Routing", "Deploying your first app"], materials: ["Laptop (bring your own)", "Starter repo", "Certificate"], bio: "Simrat is a senior front-end engineer who mentors 200+ students every year.",
    description: "Build and deploy a real React app in a single day." },
  { id: "w5", title: "Sourdough & Artisan Bread", instructor: "Chef Maria D'Souza", level: "Beginner", city: "Panchkula", venue: "The Baker's Table, Sector 11", rating: 4.6, price: 1300, day: 14, duration: "4 hours", popularity: 76, image: U("photo-1509440159596-0249088772ff"), tags: ["baking", "food"], syllabus: ["Starter care", "Dough hydration", "Shaping & scoring", "Baking on a home oven"], materials: ["Take-home starter", "Banneton basket", "Your own loaf"], bio: "Chef Maria trained in San Francisco and runs Tricity's favourite micro-bakery.",
    description: "Bake your own loaf and leave with a live sourdough starter." },
  { id: "w6", title: "Acrylic Painting: Sunsets on Canvas", instructor: "Ritu Sharma", level: "Beginner", city: "Zirakpur", venue: "Art Cafe, Baltana", rating: 4.3, price: 750, day: 11, duration: "3 hours", popularity: 64, image: U("photo-1513364776144-60967b0f800f"), tags: ["painting", "art", "date idea"], syllabus: ["Colour blending", "Sky gradients", "Silhouettes", "Finishing touches"], materials: ["Canvas 12x16", "Paints & brushes", "Apron", "Snacks"], bio: "Ritu has taught painting to 5,000+ students and runs sip-and-paint nights.",
    description: "Paint a glowing sunset in three hours. Relaxed, social and beginner friendly." },
].map((w) => ({
  ...w,
  type: "workshop",
  date: inDays(w.day, 11),
  priceLabel: `₹${w.price}`,
  facts: [["Instructor", w.instructor], ["Level", w.level], ["Duration", w.duration], ["Venue", w.venue]],
}));

/* ---------- CLASSES (6) ---------- */
const classes = [
  { id: "c1", title: "Contemporary & Bollywood Dance", instructor: "Tanvi Arora", level: "Beginner", city: "Chandigarh", venue: "Rhythm Studio, Sector 22", rating: 4.8, price: 2400, day: 1, popularity: 94, image: U("photo-1518611012118-696072aa579a"), tags: ["dancing", "fitness"], schedule: "Mon · Wed · Fri — 6:30 PM", batches: ["Mon · Wed · Fri — 6:30 PM", "Sat · Sun — 10:00 AM"], curriculum: ["Warm-up & basics", "Bollywood choreography", "Contemporary flow", "Showcase performance"],
    description: "A high-energy 4-week program that ends with a mini performance for friends and family." },
  { id: "c2", title: "Classical Kathak Foundations", instructor: "Pt. Ravi Shankar Misra", level: "All levels", city: "Panchkula", venue: "Nritya Kendra, Sector 6", rating: 4.9, price: 1800, day: 2, popularity: 69, image: U("photo-1504609813442-a8924e83f76e"), tags: ["dancing", "classical"], schedule: "Tue · Thu — 5:30 PM", batches: ["Tue · Thu — 5:30 PM", "Sat — 4:00 PM"], curriculum: ["Tatkar & footwork", "Hastas & mudras", "Teentaal basics", "Short composition"],
    description: "Learn the grace and rhythm of Kathak from a third-generation guru." },
  { id: "c3", title: "Sunrise Vinyasa Yoga", instructor: "Aditi Sood", level: "All levels", city: "Chandigarh", venue: "Rock Garden Lawns, Sector 1", rating: 4.7, price: 1500, day: 1, popularity: 91, image: U("photo-1545205597-3d9d02c29597"), tags: ["yoga", "wellness", "outdoor"], schedule: "Mon – Sat — 6:00 AM", batches: ["Mon – Sat — 6:00 AM", "Mon · Wed · Fri — 7:30 PM"], curriculum: ["Sun salutations", "Flow sequences", "Breath-work (pranayama)", "Guided relaxation"],
    description: "Start your day with a flowing 60-minute outdoor practice that builds strength and calm." },
  { id: "c4", title: "Spoken Word & Poetry Circle", instructor: "Vikram Dutt", level: "All levels", city: "Zirakpur", venue: "The Book Nook, VIP Road", rating: 4.5, price: 800, day: 3, popularity: 58, image: U("photo-1519682337058-a94d519337bc"), tags: ["poetry", "writing"], schedule: "Sat — 5:00 PM", batches: ["Sat — 5:00 PM"], curriculum: ["Rhythm & imagery", "Writing from memory", "Performance technique", "Open mic night"],
    description: "A weekly circle for writing, sharing and performing your own poems." },
  { id: "c5", title: "Salsa for Absolute Beginners", instructor: "Carlos & Neha", level: "Beginner", city: "Zirakpur", venue: "Latin Loft, Baltana", rating: 4.4, price: 1600, day: 2, popularity: 80, image: U("photo-1508807526345-15e9b5f4eaff"), tags: ["dancing", "couples", "latin"], schedule: "Wed · Fri — 7:30 PM", batches: ["Wed · Fri — 7:30 PM"], curriculum: ["Basic steps", "Partner connection", "Turns & spins", "Social dance etiquette"],
    description: "No partner needed! Learn salsa fundamentals and join our monthly social." },
  { id: "c6", title: "Guitar Basics in 30 Days", instructor: "Jasleen Kaur", level: "Beginner", city: "Panchkula", venue: "Sur Music Academy, Sector 11", rating: 4.6, price: 2000, day: 4, popularity: 75, image: U("photo-1510915361894-db8b60106cb1"), tags: ["music", "guitar"], schedule: "Mon · Thu — 6:00 PM", batches: ["Mon · Thu — 6:00 PM", "Sun — 11:00 AM"], curriculum: ["Posture & tuning", "Open chords", "Strumming patterns", "Your first full song"],
    description: "Play your first full song in a month — guitars provided for practice." },
].map((c) => ({
  ...c,
  type: "class",
  date: inDays(c.day, 18),
  priceLabel: `₹${c.price} / month`,
  facts: [["Instructor", c.instructor], ["Level", c.level], ["Schedule", c.schedule], ["Venue", c.venue]],
}));

export const staticItems = [...food, ...movies, ...events, ...workshops, ...classes];
