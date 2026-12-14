/* Checks for the demo payment form. Real card data goes only to Razorpay. */
export function validatePayment(method, d, now = new Date()) {
  if (method === "upi") return /^[\w.-]+@[\w.-]+$/.test(d.upiId) ? "" : "Enter a valid UPI ID.";
  if (!d.cardName.trim()) return "Enter the name on the card.";
  if (!/^\d{16}$/.test(d.cardNumber)) return "Enter a valid 16-digit card number.";
  const m = d.expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!m || m[1] < "01" || m[1] > "12") return "Enter expiry in MM/YY format.";
  if (new Date(2000 + Number(m[2]), Number(m[1]), 1) <= now) return "This card has expired.";
  if (!/^\d{3,4}$/.test(d.cvv)) return "Enter a valid CVV.";
  return "";
}
