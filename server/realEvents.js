/*
  Real public events, copied from the linked listings on 13 December 2026.
  Organisers can change or cancel them, so tickets are bought on the linked page.
  Past dates disappear automatically. To add one, add a row:
  [date, name, venue, area, city, price (0 = free, null = not listed), category, link, time]
*/
const CHECKED_ON = "2026-12-13";

const ROWS = [
  ["2026-12-13", "Paris Winter Wedding Edit", "Taj Chandigarh", "Sector 17", "Chandigarh", 0, "Exhibition", "https://thestagetime.com/events/chandigarh/paris-winter-wedding-edit-13-dec-2026", ""],
  ["2026-12-13", "Blind Date With Book", "Beige Cafe and Bakery", "Sector 7", "Chandigarh", 1400, "Experience", "https://thestagetime.com/events/chandigarh/blind-date-book-13-dec-2026", "11:30"],
  ["2026-12-13", "Winter & Wedding Edition", "Maya Garden City", "Zirakpur", "Zirakpur", 0, "Exhibition", "https://thestagetime.com/events/zirakpur/winter-wedding-edition-13-dec-2026", ""],
  ["2026-12-13", "Chandigarh Dance Workshop by Shyam", "DAZZ Creative Studio", "Panchkula", "Panchkula", 700, "Workshop", "https://thestagetime.com/events/panchkula/chandigarh-dance-workshop-by-shyam-13-dec-2026", ""],
  ["2026-12-13", "Osho Jain Live", "Indradhanush Auditorium", "Sector 5", "Panchkula", null, "Music", "https://chandigarhlifestyle.com/blog/events/december-events-chandigarh-2026/", ""],
  ["2026-12-14", "13th Machma Expo 2026", "Parade Ground", "Sector 17", "Chandigarh", 0, "Exhibition", "https://thestagetime.com/events/chandigarh/13th-machma-expo-2026-11-dec-2026", ""],
  ["2026-12-14", "Reminisce 2026", "ISTC Auditorium, AcSIR-CSIO", "Chandigarh", "Chandigarh", 500, "Culture", "https://thestagetime.com/events/chandigarh/reminisce-2026-14-dec-2026", ""],
  ["2026-12-15", "Drama Queen", "Novotel Chandigarh", "Chandigarh", "Chandigarh", 0, "Exhibition", "https://thestagetime.com/events/chandigarh/drama-queen-15-dec-2026", ""],
  ["2026-12-15", "December to Remember", "Olive Café & Bar", "Chandigarh", "Chandigarh", 0, "Experience", "https://thestagetime.com/events/chandigarh/december-remember-15-dec-2026", ""],
  ["2026-12-15", "The Winter Edit", "Chandigarh Club", "Chandigarh", "Chandigarh", 0, "Exhibition", "https://thestagetime.com/events/chandigarh/winter-edit-15-dec-2026", ""],
  ["2026-12-16", "Ardour 2026: Poetry Recitation Competition", "Community Centre, CSIR-CSIO", "Sector 30", "Chandigarh", 0, "Culture", "https://thestagetime.com/events/chandigarh/ardour-2026-poetry-recitation-competition-16-dec-2026", ""],
  ["2026-12-17", "PRÊT-À-POP: Winter Soirée", "Hyatt Centric", "Chandigarh", "Chandigarh", 0, "Exhibition", "https://thestagetime.com/events/chandigarh/pret-pop-winter-soiree-17-dec-2026", ""],
  ["2026-12-17", "Spring Summer", "The Palace by Hilton", "Zirakpur", "Zirakpur", 0, "Exhibition", "https://thestagetime.com/events/zirakpur/spring-summer-17-dec-2026", ""],
  ["2026-12-17", "FROEXPO Chandigarh 2026", "Park Plaza", "Zirakpur", "Zirakpur", 885, "Exhibition", "https://thestagetime.com/events/zirakpur/froexpo-chandigarh-2026-17-dec-2026", ""],
  ["2026-12-18", "Simran Jat: Chandigarh", "DAZZ Creative Studio", "Panchkula", "Panchkula", 1000, "Experience", "https://thestagetime.com/events/panchkula/simran-jat-chandigarh-18-dec-2026", ""],
  ["2026-12-19", "Chandigarh Comedy Festival 2026", "Bal Bhawan", "Sector 23", "Chandigarh", null, "Comedy", "https://chandigarhlifestyle.com/blog/events/december-events-chandigarh-2026/", ""],
  ["2026-12-19", "Kal Ki Chinta Nahi Karta ft. Ravi Gupta", "Indradhanush Auditorium", "Sector 5", "Panchkula", 999, "Comedy", "https://thestagetime.com/events/panchkula/kal-ki-chinta-nahi-karta-ft-ravi-gupta-19-dec-2026", "19:30"],
  ["2026-12-19", "Nari Tu Narayani: Most Influential Women Awards", "Parade Ground", "Sector 5", "Panchkula", 0, "Culture", "https://thestagetime.com/events/panchkula/nari-tu-narayani-most-influential-women-awards-19-dec-2026", ""],
  ["2026-12-19", "HLP Social Squares Winter Carnival", "Zirakpur–Patiala Highway", "Zirakpur", "Zirakpur", 0, "Carnival", "https://thestagetime.com/events/zirakpur/hlp-social-squares-winter-carnival-19-dec-2026", ""],
  ["2026-12-20", "Orange XP Chandigarh", "Hop Up", "Zirakpur", "Zirakpur", 0, "Experience", "https://thestagetime.com/events/zirakpur/orange-xp-chandigarh-20-dec-2026", ""],
  ["2026-12-20", "Pristine Luxe Affair: Christmas Party", "City, Main Park 1", "Zirakpur", "Zirakpur", 0, "Carnival", "https://thestagetime.com/events/zirakpur/pristine-luxe-affair-christmas-party-20-dec-2026", ""],
  ["2026-12-20", "The December Chapter", "Sushma Grande", "Zirakpur", "Zirakpur", 0, "Exhibition", "https://thestagetime.com/events/zirakpur/december-chapter-20-dec-2026", ""],
  ["2026-12-24", "The Big Scene", "Orbit Signature Walk", "Zirakpur", "Zirakpur", 0, "Experience", "https://thestagetime.com/events/zirakpur/big-scene-24-dec-2026", ""],
  ["2026-12-24", "Winter Ball 2026", "Shivalik Country Club, MDC", "Panchkula", "Panchkula", 0, "Nightlife", "https://thestagetime.com/events/panchkula/winter-ball-2026-24-dec-2026", ""],
  ["2026-12-24", "Merry Market", "Hotel Bella Vista", "Panchkula", "Panchkula", 0, "Carnival", "https://thestagetime.com/events/panchkula/merry-market-24-dec-2026", ""],
  ["2026-12-24", "Mehfil-e-Bazaar: Pre-Christmas & New Year Celebration", "Uptown Skyla", "Zirakpur", "Zirakpur", 0, "Carnival", "https://thestagetime.com/events/zirakpur/mehfil-e-bazaar-pre-christmas-new-year-celebration-24-dec-2026", ""],
  ["2026-12-24", "Santa & Senorita", "The Apt", "Zirakpur", "Zirakpur", 1200, "Nightlife", "https://thestagetime.com/events/zirakpur/santa-senorita-24-dec-2026", ""],
  ["2026-12-24", "X'Mas Eve Celebration", "Holiday Inn Chandigarh Zirakpur", "Zirakpur", "Zirakpur", 2999, "Nightlife", "https://thestagetime.com/events/zirakpur/x-mas-eve-celebration-24-dec-2026", "19:00"],
  ["2026-12-24", "Christmas Eve at BOHO", "BOHO Cafe, Bar & Garden", "Zirakpur", "Zirakpur", 1500, "Nightlife", "https://thestagetime.com/events/zirakpur/christmas-eve-boho-24-dec-2026", ""],
  ["2026-12-25", "Stars of Panchkula: Christmas Carnival", "Sky World School", "Sector 21", "Panchkula", 500, "Carnival", "https://thestagetime.com/events/panchkula/stars-panchkula-christmas-carnival-25-dec-2026", ""],
  ["2026-12-25", "Mold & Jingle", "FunVille, Bella Vista", "Panchkula", "Panchkula", 2000, "Workshop", "https://thestagetime.com/events/panchkula/mold-jingle-25-dec-2026", ""],
  ["2026-12-26", "Premium Social-Experience Trip for Solos", "Hops n Grains The Microbrewery", "Panchkula", "Panchkula", 2400, "Experience", "https://thestagetime.com/events/panchkula/premium-social-experience-trip-solos-26-dec-2026", ""],
  ["2026-12-27", "Carnival: DLF Valley Club Panchkula", "DLF The Valley", "Panchkula", "Panchkula", 0, "Carnival", "https://thestagetime.com/events/panchkula/carnival-dlf-valley-club-panchkula-27-dec-2026", ""],
  ["2026-12-30", "Farewell Khvuzzs", "Ameeri Club", "Sector 5", "Panchkula", 750, "Nightlife", "https://thestagetime.com/events/panchkula/farewell-khvuzzs-30-dec-2026", ""],
  ["2026-12-31", "New Year Bollywood Theme Party", "Craaazy Monks", "Zirakpur", "Zirakpur", 1499, "Nightlife", "https://thestagetime.com/events", ""],
];

const realEvents = ROWS.map(([date, name, venue, location, city, price, category, url, time]) => ({
  id: "real-" + `${date}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  type: "event", name, venue, location, city, date, time, price, category, url,
  external: true,
  source: url.includes("thestagetime") ? "The Stage Time" : "Chandigarh Lifestyle",
  rating: 0, popularity: 45, capacity: null, booked: 0,
  images: ["/img/live-event.svg"],
  description: `${name} at ${venue}, ${city}. Listed publicly; checked on 13 December 2026. Confirm details with the organiser before you go.`,
}));

module.exports = { realEvents, CHECKED_ON };
