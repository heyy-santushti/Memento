import { cities, fallbackImages } from "../data/constants";

/* =====================================================
   LIVE EVENTS — parse the markdown feed from
   The Stage Time into catalog-shaped "event" items.
===================================================== */

export function detectEventTags(title) {
  const t = title.toLowerCase();
  if (/(comedy|stand up|stand-up|laugh)/.test(t)) return ["comedy"];
  if (/(concert|live|music|sufi|dj)/.test(t)) return ["live music"];
  if (/(workshop|making|art)/.test(t)) return ["art"];
  if (/(theatre|theater|exhibition|cultural)/.test(t)) return ["culture"];
  if (/(party|night)/.test(t)) return ["nightlife"];
  return ["live"];
}

export function parsePriceNumber(text) {
  const m = String(text || "").match(/₹\s?([\d,]+)/);
  return m ? Number(m[1].replace(/,/g, "")) : null;
}

export function parseEvents(markdown) {
  const lines = markdown.split("\n").map((l) => l.trim()).filter(Boolean);
  const parsed = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.startsWith("### ")) continue;

    const title = line.replace(/^###\s*/, "").trim();
    if (!title || ["Explore", "Info", "Newsletter"].includes(title)) continue;

    const block = lines.slice(Math.max(0, i - 5), Math.min(lines.length, i + 18));
    const blockText = block.join(" ");

    const dateMatch = blockText.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},\s+\d{4}\b/i);
    if (!dateMatch) continue;

    const eventDate = new Date(dateMatch[0]);
    if (Number.isNaN(eventDate.getTime()) || eventDate.getTime() < Date.now() - 864e5) continue;
    eventDate.setHours(19, 0, 0, 0);

    const city = cities.find((c) => blockText.toLowerCase().includes(c.toLowerCase()));
    if (!city) continue;

    let venue = "Venue TBA";
    const dateIndex = block.findIndex((x) => x.toLowerCase() === dateMatch[0].toLowerCase());
    if (dateIndex !== -1) {
      const v = block.slice(dateIndex + 1).find(
        (x) => x && !/^[#[!]/.test(x) && !x.includes("RSVP Now") && !/^(Free entry|Entry from)/i.test(x) && !cities.includes(x)
      );
      if (v) venue = v.replace(/\[|\]/g, "").trim();
    }

    const priceLine = block.find((x) => /₹\s?\d+/.test(x)) || "";
    const price = parsePriceNumber(priceLine);

    let image = "";
    for (let j = Math.max(0, i - 8); j < i; j++) {
      const im = lines[j].match(/!\[[^\]]*\]\(([^)]+)\)/);
      if (im) image = im[1];
    }

    const id = `live-${city}-${title}-${dateMatch[0]}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    parsed.push({
      id,
      type: "event",
      live: true,
      title,
      city,
      venue,
      date: eventDate.toISOString(),
      price: price ?? null,
      priceLabel: price == null ? "Price TBA" : `Entry from ₹${price}`,
      rating: 4.2,
      popularity: 60,
      image: image || fallbackImages[parsed.length % fallbackImages.length],
      tags: detectEventTags(title),
      artists: [],
      lineup: [],
      faq: [],
      description: `${title} is happening at ${venue}, ${city}. Listing sourced live from The Stage Time.`,
      facts: [["Source", "The Stage Time"], ["Venue", venue], ["City", city]],
    });
  }

  const unique = new Map();
  parsed.forEach((e) => unique.has(e.id) || unique.set(e.id, e));
  return [...unique.values()].sort((a, b) => new Date(a.date) - new Date(b.date));
}
