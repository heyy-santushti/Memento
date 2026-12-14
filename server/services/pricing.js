/* All money is computed on the server. The browser only sends choices. */
const PREMIUM_PRICE = 499;
const PREMIUM_DISCOUNT = 0.1;
const GROUP_MIN = 5;
const GROUP_DISCOUNT = 0.08;
const REFERRAL_DISCOUNT = 100;
const DELIVERY_FEE = 40;

function bad(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

/* Returns { quantity, subtotal, lines } for the requested booking. */
function basePrice(item, body) {
  if (item.type === "food") {
    const lines = (Array.isArray(body.lines) ? body.lines : []).map(({ name, qty }) => {
      const dish = (item.menu || []).find((d) => d.name === name);
      if (!dish || !Number.isInteger(qty) || qty < 1 || qty > 20) throw bad("Invalid cart item");
      return { name, qty, price: dish.price };
    });
    if (!lines.length) throw bad("Your cart is empty");
    return {
      lines,
      quantity: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.price, 0),
    };
  }
  const quantity = item.type === "movie" ? (body.seats || []).length : Number(body.quantity || 1);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) throw bad("Choose between 1 and 10 tickets");
  return { quantity, subtotal: quantity * (item.price || 0), lines: [] };
}

function quote(item, body, { user, referralValid = false, reward = 0 } = {}) {
  const base = basePrice(item, body);
  const discounts = [];
  if (user?.membership === "premium" && base.subtotal > 0) {
    discounts.push({ label: "Premium member 10%", amount: Math.round(base.subtotal * PREMIUM_DISCOUNT) });
  }
  if (item.type !== "food" && base.quantity >= GROUP_MIN && base.subtotal > 0) {
    discounts.push({ label: "Group booking 8%", amount: Math.round(base.subtotal * GROUP_DISCOUNT) });
  }
  let fee = item.type === "food" ? DELIVERY_FEE : 0;
  if (fee && user?.membership === "premium") fee = 0;
  let total = base.subtotal - discounts.reduce((n, d) => n + d.amount, 0);
  if (referralValid && total > 0) {
    const amount = Math.min(REFERRAL_DISCOUNT, total);
    discounts.push({ label: "Referral code", amount });
    total -= amount;
  }
  if (reward > 0 && total > 0) {
    const amount = Math.min(reward, total);
    discounts.push({ label: "Referral reward", amount, reward: true });
    total -= amount;
  }
  return { ...base, discounts, fee, total: total + fee };
}

module.exports = { quote, bad, PREMIUM_PRICE, REFERRAL_DISCOUNT };
