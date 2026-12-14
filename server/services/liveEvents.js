/*
  Real events for the Tricity from the source your original app used.
  The server fetches and caches them for 5 minutes.
*/
const CITIES = ["Chandigarh", "Zirakpur", "Panchkula"];
const TTL = 5 * 60 * 1000;

function detectCategory(title) {
  const t = title.toLowerCase();
  const has = (...w) => w.some((x) => new RegExp(`\\b${x}\\b`).test(t));
  if (has("comedy", "stand up", "stand-up", "laugh")) return "Comedy";
  if (has("concert", "live", "music", "sufi", "dj")) return "Music";
  if (has("workshop", "making", "art")) return "Workshop";
  if (has("theatre", "theater", "exhibition", "cultural")) return "Culture";
  if (has("party", "night")) return "Nightlife";
  return "Events";
}

function parseEvents(markdown, now = Date.now()) {
  const lines = markdown.split("\n").map((l) => l.trim()).filter(Boolean);
  const found = new Map();

  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith("### ")) continue;
    const title = lines[i].slice(4).trim();
    if (!title || ["Explore", "Info", "Newsletter"].includes(title)) continue;

    // look only at this card: up to the next heading
    let end = i + 1;
    while (end < lines.length && end < i + 18 && !lines[end].startsWith("### ")) end++;
    let block = lines.slice(i, end);
    // stop at the price line, so the next card's labels are not read as this card's city
    const last = block.findIndex((l) => /^(Free entry|Entry from)/i.test(l));
    if (last !== -1) block = block.slice(0, last + 1);
    const text = block.join(" ");

    const dateText = text.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},\s+\d{4}\b/i)?.[0];
    if (!dateText) continue;
    const when = new Date(dateText + " 23:59");
    if (Number.isNaN(when.getTime()) || when.getTime() < now) continue;
    const city = CITIES.find((c) => text.toLowerCase().includes(c.toLowerCase()));
    if (!city) continue;

    const after = block.slice(block.findIndex((l) => l.includes(dateText)) + 1);
    const venue =
      after.find((l) => !/^[#[!]/.test(l) && !/RSVP|^Free entry|^Entry from/i.test(l) && !CITIES.includes(l)) || "Venue TBA";
    const priceMatch = text.match(/₹\s?([\d,]+)/);
    const price = priceMatch ? Number(priceMatch[1].replace(/,/g, "")) : /free entry/i.test(text) ? 0 : null;

    let image = "";
    for (let j = Math.max(0, i - 8); j < i; j++) {
      image = lines[j].match(/!\[[^\]]*\]\((https?:[^)]+)\)/)?.[1] || image;
    }

    const id = "live-" + `${city}-${title}-${dateText}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const y = when.getFullYear();
    const m = String(when.getMonth() + 1).padStart(2, "0");
    const d = String(when.getDate()).padStart(2, "0");
    found.set(id, {
      id, type: "event", name: title, city, location: city, venue, date: `${y}-${m}-${d}`,
      price, rating: 0, popularity: 40, category: detectCategory(title), source: "The Stage Time",
      external: true, url: "https://thestagetime.com/events",
      images: [image || "/img/live-event.svg"], capacity: null, booked: 0,
      description: `${title} is an upcoming event listed in ${city}. Listing from The Stage Time.`,
    });
  }
  return [...found.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function createLiveEvents(url, fetchImpl = (...a) => fetch(...a)) {
  let cache = [];
  let fetchedAt = 0;
  let pending = null;

  async function refresh() {
    try {
      const res = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      cache = parseEvents(await res.text());
      fetchedAt = Date.now();
      return true;
    } catch (err) {
      console.warn("Live events unavailable:", err.message);
      fetchedAt = Date.now() - TTL + 60000; // retry in a minute
      return false;
    } finally {
      pending = null;
    }
  }

  return {
    enabled: Boolean(url),
    cached: () => cache,
    async get({ force = false } = {}) {
      if (!url) return { events: [], ok: false };
      let ok = true;
      if (force || Date.now() - fetchedAt > TTL) {
        pending = pending || refresh();
        ok = await pending;
      }
      return { events: cache, ok };
    },
  };
}

module.exports = { parseEvents, detectCategory, createLiveEvents };
