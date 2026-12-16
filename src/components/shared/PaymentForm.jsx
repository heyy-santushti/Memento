import { useState } from "react";
import { Field, Tabs } from "../ui";
import { validate, required, cardNumberRule, expiryRule, cvvRule, upiRule } from "../../utils/validators";
import { rupee } from "../../utils/format";

const cardRules = { name: required("Name on card"), number: cardNumberRule, expiry: expiryRule, cvv: cvvRule };
const upiRules = { upi: upiRule };

/* Reusable payment step — demo only, nothing is charged. */
export default function PaymentForm({ total, loading, onPay, payLabel }) {
  const [method, setMethod] = useState("card");
  const [v, setV] = useState({ name: "", number: "", expiry: "", cvv: "", upi: "" });
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => {
    let val = e.target.value;
    if (k === "number") val = val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
    if (k === "expiry") {
      val = val.replace(/[^\d]/g, "").slice(0, 4);
      if (val.length > 2) val = `${val.slice(0, 2)}/${val.slice(2)}`;
    }
    if (k === "cvv") val = val.replace(/\D/g, "").slice(0, 4);
    setV((c) => ({ ...c, [k]: val }));
    if (errors[k]) setErrors((c) => ({ ...c, [k]: "" }));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(v, method === "card" ? cardRules : upiRules);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onPay(method === "card" ? `Card •••• ${v.number.replace(/\s/g, "").slice(-4)}` : `UPI (${v.upi.trim()})`);
  };

  return (
    <form onSubmit={submit} noValidate className="payment-form">
      <Tabs tabs={[{ id: "card", label: "💳 Card" }, { id: "upi", label: "📱 UPI" }]} active={method} onChange={(m) => { setMethod(m); setErrors({}); }}>
        {method === "card" ? (
          <div className="form-stack">
            <Field label="Name on card" value={v.name} onChange={set("name")} error={errors.name} autoComplete="cc-name" placeholder="As printed on the card" />
            <Field label="Card number" inputMode="numeric" value={v.number} onChange={set("number")} error={errors.number} autoComplete="cc-number" placeholder="4242 4242 4242 4242" />
            <div className="form-row">
              <Field label="Expiry" value={v.expiry} onChange={set("expiry")} error={errors.expiry} autoComplete="cc-exp" placeholder="MM/YY" />
              <Field label="CVV" type="password" inputMode="numeric" value={v.cvv} onChange={set("cvv")} error={errors.cvv} autoComplete="cc-csc" placeholder="•••" />
            </div>
          </div>
        ) : (
          <Field label="UPI ID" value={v.upi} onChange={set("upi")} error={errors.upi} placeholder="name@okbank" hint="You'll get a collect request in your UPI app." />
        )}
      </Tabs>
      <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
        {loading ? <><span className="btn-spin" /> Processing…</> : payLabel || `Pay ${rupee(total)}`}
      </button>
      <p className="secure-note">🔒 End-to-end encrypted · 256-bit secure checkout</p>
    </form>
  );
}
