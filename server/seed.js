/* Sample catalogue. Venues, people and prices are fictional demo data. */
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const PLACES = {
  Chandigarh: { "Sector 17": [30.7411, 76.7791], "Sector 35": [30.7246, 76.7603], "Sector 26": [30.7268, 76.8085], "Elante Mall": [30.7056, 76.8013] },
  Zirakpur: { "VIP Road": [30.6509, 76.8174], "Ambala Highway": [30.6425, 76.8173] },
  Panchkula: { "Sector 5": [30.6942, 76.8606], "Sector 11": [30.6832, 76.8495] },
};

const day = (n) => {
  const d = new Date(Date.now() + n * 86400000);
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

function place(city, area) {
  const [lat, lng] = PLACES[city][area];
  return { city, location: area, lat, lng };
}

function make(type, i, name, city, area, extra) {
  const id = `${type}-${i + 1}`;
  return {
    id, type, name, ...place(city, area),
    images: [`/img/${id}.svg`],
    date: null, price: 0, rating: 4, popularity: 50, capacity: null, booked: 0,
    createdBy: "seed", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    ...extra,
  };
}

function seedItems() {
  const m = (name, price) => ({ name, price });
  const food = [
    ["Tandoor Courtyard", "Chandigarh", "Sector 35", "North Indian", 350, 4.6, 30, [m("Paneer Tikka", 260), m("Dal Makhani", 240), m("Butter Naan", 60), m("Gulab Jamun", 120)]],
    ["Dosa Junction", "Chandigarh", "Sector 17", "South Indian", 180, 4.4, 25, [m("Masala Dosa", 150), m("Idli Sambar", 110), m("Filter Coffee", 70)]],
    ["Slice Lab", "Chandigarh", "Elante Mall", "Italian", 550, 4.3, 35, [m("Margherita Pizza", 320), m("Arrabbiata Pasta", 290), m("Tiramisu", 220)]],
    ["Wok This Way", "Zirakpur", "VIP Road", "Chinese", 300, 4.1, 40, [m("Hakka Noodles", 210), m("Veg Manchurian", 230), m("Momos", 140)]],
    ["The Green Bowl", "Panchkula", "Sector 11", "Healthy", 420, 4.7, 28, [m("Quinoa Salad", 310), m("Smoothie Bowl", 260), m("Cold Pressed Juice", 180)]],
    ["Burger Barn", "Zirakpur", "Ambala Highway", "Fast Food", 220, 3.9, 30, [m("Classic Veg Burger", 160), m("Chicken Burger", 210), m("Peri Peri Fries", 120)]],
    ["Biryani House", "Panchkula", "Sector 5", "Hyderabadi", 380, 4.5, 45, [m("Veg Biryani", 260), m("Chicken Biryani", 340), m("Raita", 70)]],
    ["Cafe Verse", "Chandigarh", "Sector 26", "Cafe", 480, 4.2, 35, [m("Cappuccino", 160), m("Club Sandwich", 280), m("Cheesecake", 260)]],
    ["Sweet Story", "Chandigarh", "Sector 17", "Desserts", 250, 3.6, 20, [m("Brownie Sundae", 210), m("Kulfi Falooda", 150)]],
  ].map(([name, city, area, cuisine, price, rating, mins, menu], i) =>
    make("food", i, name, city, area, {
      category: cuisine, price, rating, popularity: 90 - i * 6, deliveryMinutes: mins, menu,
      hours: "11:00 AM – 11:00 PM",
      description: `${cuisine} favourites from ${area}, ${city}. Delivery in about ${mins} minutes.`,
    }));

  const movie = [
    ["Big Buck Bunny", "Animation", 180, 4.4, "aqz-KE-bpKQ", "A gentle giant rabbit has had enough of three woodland bullies.", "Blender open movie (animated cast)"],
    ["Sintel", "Fantasy", 220, 4.6, "eRsGyueVLvQ", "A lone traveller searches for the baby dragon she once rescued.", "Blender open movie (animated cast)"],
    ["Tears of Steel", "Sci-Fi", 260, 4.0, "R6MlUcmOul8", "A small crew tries to rewrite the past to save a future overrun by robots.", "Derek de Lint, Sergio Hasselbaink"],
    ["Spring", "Adventure", 200, 4.7, "WhWc3b3KhnY", "A shepherd girl and her dog face ancient spirits to bring back spring.", "Blender open movie (animated cast)"],
    ["Cosmos Laundromat", "Drama", 240, 3.8, "Y-rmzh0PI3c", "A depressed sheep meets a salesman who offers him a new life.", "Blender open movie (animated cast)"],
  ].map(([name, genre, price, rating, yt, synopsis, cast], i) =>
    make("movie", i, name, "Chandigarh", "Elante Mall", {
      category: genre, price, rating, popularity: 95 - i * 9, trailer: yt, cast,
      venue: "Memento Cineplex, Elante Mall", showtimes: ["10:30", "14:00", "18:15", "21:30"],
      capacity: 48, description: synopsis,
    }));

  const event = [
    ["Sufi Night Live", "Music", "Chandigarh", "Sector 26", 799, 4.8, 2, "Noor Ensemble", "The Amphitheatre"],
    ["Laugh Riot Stand-up", "Comedy", "Zirakpur", "VIP Road", 499, 4.3, 5, "Kabir Sethi, Meher Gill", "The Mic Room"],
    ["Tricity Art Walk", "Culture", "Chandigarh", "Sector 17", 0, 4.1, 1, "Local artists", "Sector 17 Plaza"],
    ["Indie Beats Festival", "Music", "Panchkula", "Sector 5", 1499, 4.6, 12, "The Monsoon Club, Rang", "Town Park Grounds"],
    ["Neon Dance Party", "Nightlife", "Zirakpur", "Ambala Highway", 999, 3.9, 20, "DJ Aria", "Pulse Lounge"],
    ["Theatre: The Last Letter", "Culture", "Chandigarh", "Sector 35", 350, 4.5, 26, "Manch Collective", "Studio Theatre"],
  ].map(([name, cat, city, area, price, rating, inDays, artists, venue], i) =>
    make("event", i, name, city, area, {
      category: cat, price, rating, popularity: 92 - i * 7, date: day(inDays), time: "19:00", artists, venue,
      capacity: 60, lineup: artists.split(", "),
      description: `${cat} at ${venue}, ${city}, featuring ${artists}.`,
      faq: [
        { q: "When do gates open?", a: "45 minutes before the show." },
        { q: "Is there an age limit?", a: "Ages 16 and above unless a guardian is present." },
        { q: "Can I cancel?", a: "Yes, from your dashboard before the event date." },
      ],
    }));

  const workshop = [
    ["Pottery for Beginners", "Craft", "Chandigarh", "Sector 26", 1200, 4.7, 3, "Anika Rao", "Beginner"],
    ["Street Photography", "Photography", "Chandigarh", "Sector 17", 900, 4.4, 8, "Dev Malhotra", "Intermediate"],
    ["Home Baking Masterclass", "Cooking", "Panchkula", "Sector 11", 1500, 4.8, 4, "Chef Simran", "Beginner"],
    ["Watercolour Weekend", "Art", "Zirakpur", "VIP Road", 450, 4.0, 15, "Ira Kapoor", "Beginner"],
    ["Public Speaking Lab", "Skills", "Chandigarh", "Sector 35", 0, 3.7, 22, "Arjun Bedi", "All levels"],
  ].map(([name, cat, city, area, price, rating, inDays, instructor, level], i) =>
    make("workshop", i, name, city, area, {
      category: cat, price, rating, popularity: 80 - i * 8, date: day(inDays), time: "11:00",
      instructor, level, capacity: 12, venue: `Memento Studio, ${area}`,
      description: `A hands-on ${cat.toLowerCase()} workshop led by ${instructor}.`,
      syllabus: ["Foundations and tools", "Guided practice", "Your own project", "Feedback circle"],
      materials: "All materials are provided. Wear comfortable clothes.",
      bio: `${instructor} has taught ${cat.toLowerCase()} to local groups for several years.`,
    }));

  const cls = [
    ["Bollywood Dance", "Dancing", "Chandigarh", "Sector 35", 2000, 4.6, "Ria Sharma", "Beginner", "Mon & Wed, 6 PM"],
    ["Spoken Poetry Circle", "Poetry", "Chandigarh", "Sector 17", 800, 4.5, "Zoya Ahmed", "All levels", "Saturday, 4 PM"],
    ["Morning Yoga", "Yoga", "Panchkula", "Sector 5", 1200, 4.9, "Harsh Vardhan", "All levels", "Daily, 6:30 AM"],
    ["Contemporary Dance", "Dancing", "Zirakpur", "VIP Road", 2500, 4.2, "Neil D'Souza", "Intermediate", "Tue & Thu, 7 PM"],
    ["Guitar Basics", "Music", "Chandigarh", "Sector 26", 1800, 4.3, "Sahil Jain", "Beginner", "Sunday, 11 AM"],
    ["Community Zumba", "Fitness", "Panchkula", "Sector 11", 0, 3.5, "Pooja Nanda", "All levels", "Friday, 7 AM"],
  ].map(([name, cat, city, area, price, rating, instructor, level, schedule], i) =>
    make("class", i, name, city, area, {
      category: cat, price, rating, popularity: 85 - i * 7, date: day(i * 4 + 1),
      instructor, level, schedule, capacity: 15, venue: `Memento Studio, ${area}`,
      description: `${cat} class with ${instructor}. Monthly batch, ${schedule}.`,
      curriculum: ["Week 1: Basics", "Week 2: Technique", "Week 3: Practice", "Week 4: Showcase"],
      bio: `${instructor} leads small batches so everyone gets individual attention.`,
    }));

  return [...food, ...movie, ...event, ...workshop, ...cls];
}

async function seed(db, config) {
  // Events are real listings (realEvents.js). The invented ones are only for demos and tests.
  const wanted = (i) => i.type !== "event" || config.sampleEvents;
  if (db.all("items").length === 0) seedItems().filter(wanted).forEach((i) => db.insert("items", i));
  db.find("items", (i) => i.createdBy === "seed" && !wanted(i)).forEach((i) => db.remove("items", i.id));

  if (db.all("content").length === 0) {
    db.insert("content", {
      id: "site",
      banners: [
        { title: "Make Tonight Memorable", text: "Music, comedy, culture and unforgettable nights." },
        { title: "Find Your Next Experience", text: "Discover events happening around the Tricity." },
        { title: "Live. Laugh. Repeat.", text: "From live music to comedy and nightlife." },
        { title: "Your Weekend Starts Here", text: "Find something exciting to do this weekend." },
      ],
      featured: [],
    });
  }

  if (config.adminEmail && config.adminPassword && !db.one("users", (u) => u.email === config.adminEmail)) {
    db.insert("users", {
      id: crypto.randomUUID(), name: "Admin", email: config.adminEmail, role: "admin",
      passwordHash: await bcrypt.hash(config.adminPassword, 10), blocked: false,
      favorites: [], settings: {}, referralCode: "MEMADMIN", membership: "free", createdAt: new Date().toISOString(),
    });
  }
}

module.exports = { seed, seedItems, PLACES };
