/* Razorpay when keys are configured, otherwise a clearly labelled demo mode. */
const crypto = require("crypto");

function createPayments({ keyId, secret }, fetchImpl = (...a) => fetch(...a)) {
  const enabled = Boolean(keyId && secret);
  const auth = "Basic " + Buffer.from(`${keyId}:${secret}`).toString("base64");

  async function call(path, body) {
    const res = await fetchImpl("https://api.razorpay.com/v1" + path, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw Object.assign(new Error("Payment provider error"), { status: 502 });
    return res.json();
  }

  return {
    enabled,
    keyId: enabled ? keyId : "",
    createOrder: (rupees, receipt) => call("/orders", { amount: rupees * 100, currency: "INR", receipt }),
    verify(orderId, paymentId, signature) {
      const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
      const given = Buffer.from(String(signature || ""));
      return given.length === expected.length && crypto.timingSafeEqual(given, Buffer.from(expected));
    },
    refund: (paymentId, rupees) => call(`/payments/${paymentId}/refund`, { amount: rupees * 100 }),
  };
}

module.exports = { createPayments };
