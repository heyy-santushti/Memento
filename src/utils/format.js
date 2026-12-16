/* =====================================================
   FORMAT HELPERS
===================================================== */

export function formatDate(dateText, opts) {
  if (!dateText) return "Open daily";
  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) return String(dateText);
  return date.toLocaleDateString("en-IN", opts || { weekday: "short", day: "numeric", month: "short" });
}

export function formatTime(dateText) {
  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

export function formatDateTime(dateText) {
  return `${formatDate(dateText, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · ${formatTime(dateText)}`;
}

export const rupee = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "M";
}

export function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function calculateReservationFee(restaurant, guests = 2) {
  const pricing = restaurant?.reservationPricing;
  if (!pricing || pricing.model === "free" || !pricing.rate) {
    return {
      model: "free",
      rate: 0,
      fee: 0,
      label: pricing?.label || "Table Reservation",
      isFree: true,
      text: "Free",
      unitText: "Free Reservation",
      deposit: false,
    };
  }

  if (pricing.model === "per_person") {
    const fee = pricing.rate * guests;
    return {
      model: "per_person",
      rate: pricing.rate,
      fee,
      label: pricing.label || "Table Reservation Deposit",
      isFree: false,
      text: `₹${fee}`,
      unitText: `₹${pricing.rate} × ${guests} guests`,
      deposit: Boolean(pricing.deposit),
    };
  }

  // flat fee per booking
  const fee = pricing.rate;
  return {
    model: "flat",
    rate: pricing.rate,
    fee,
    label: pricing.label || "Table Reservation Fee",
    isFree: false,
    text: `₹${fee}`,
    unitText: `₹${pricing.rate} (Flat fee)`,
    deposit: Boolean(pricing.deposit),
  };
}
