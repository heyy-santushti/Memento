/* Loads Razorpay Checkout only when it is needed. */
let loading;

function load() {
  if (window.Razorpay) return Promise.resolve();
  loading =
    loading ||
    new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = resolve;
      s.onerror = () => {
        loading = null;
        reject(new Error("Could not load the payment window"));
      };
      document.head.appendChild(s);
    });
  return loading;
}

export async function payWithRazorpay(key, order, user, description) {
  await load();
  return new Promise((resolve, reject) => {
    new window.Razorpay({
      key,
      order_id: order.id,
      amount: order.amount,
      currency: "INR",
      name: "Memento",
      description,
      prefill: { name: user.name, email: user.email, contact: user.phone },
      handler: (r) => resolve({ paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
      modal: { ondismiss: () => reject(new Error("Payment was cancelled")) },
    }).open();
  });
}
