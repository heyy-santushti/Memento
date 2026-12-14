/* Checkout for every category. Steps: choose, details, payment. */
import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { subscribe } from "../api/realtime";
import { useAuth } from "../context/auth";
import { useCart, useItems } from "../context/data";
import { actionLabel, ActionButton } from "../components/ItemCard";
import { validatePayment } from "../utils/validate";
import { formatDate, formatPrice, localDate } from "../utils/format";
import { payWithRazorpay } from "../utils/razorpay";
import { track } from "../utils/analytics";
import { useSeo } from "../hooks";

export function SeatMap({ taken, selected, onToggle }) {
  return (
    <div className="seats">
      <div className="screen">SCREEN</div>
      {["A", "B", "C", "D", "E", "F"].map((row) => (
        <div key={row} className="seat-row">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const seat = row + n;
            const busy = taken.includes(seat);
            const on = selected.includes(seat);
            return (
              <button type="button" key={seat} className={`seat ${on ? "on" : ""}`} disabled={busy} aria-pressed={on}
                aria-label={`Seat ${seat}${busy ? " taken" : ""}`} onClick={() => onToggle(seat)}>
                {seat}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const STEPS = ["Choose", "Details", "Pay"];
const BLANK_PAYMENT = { cardName: "", cardNumber: "", expiry: "", cvv: "", upiId: "" };

export default function Booking() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { items, loading, reload } = useItems();
  const cart = useCart();
  const item = items.find((i) => i.id === id);
  useSeo("Checkout");

  const [step, setStep] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState(localDate());
  const [showtime, setShowtime] = useState(params.get("time") || "");
  const [seats, setSeats] = useState([]);
  const [taken, setTaken] = useState([]);
  const [guests, setGuests] = useState("");
  const [address, setAddress] = useState("");
  const [referral, setReferral] = useState("");
  const [price, setPrice] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState("card");
  const [payment, setPayment] = useState(BLANK_PAYMENT);
  const [config, setConfig] = useState(null);

  useEffect(() => {
    api("/config").then(setConfig).catch((e) => setError(e.message));
  }, []);

  // Live seat map
  const isMovie = item?.type === "movie";
  useEffect(() => {
    if (!isMovie || !showtime) return undefined;
    const apply = (list) => {
      setTaken(list);
      setSeats((s) => s.filter((x) => !list.includes(x)));
    };
    setSeats([]);
    api(`/items/${id}/seats?date=${date}&showtime=${showtime}`, { fresh: true }).then((d) => apply(d.taken)).catch((e) => setError(e.message));
    return subscribe((e) => {
      if (e.type === "seats" && e.itemId === id && e.showtime === showtime && e.date === date) apply(e.taken);
    });
  }, [isMovie, id, date, showtime]);

  const toggleSeat = useCallback((seat) => {
    setSeats((s) => (s.includes(seat) ? s.filter((x) => x !== seat) : s.length < 10 ? [...s, seat] : s));
  }, []);

  if (loading) return <div className="container"><div className="panel skeleton tall" /></div>;
  if (!item || (item.type === "food" && cart.itemId !== item.id)) {
    return <div className="state"><h2>Nothing to check out</h2><Link className="button" to="/explore">Explore</Link></div>;
  }
  if (item.external) {
    return (
      <div className="state">
        <h2>Tickets are sold by the organiser</h2>
        <ActionButton item={item} />
      </div>
    );
  }
  if (!user) {
    return (
      <div className="state">
        <h2>Log in to continue</h2>
        <Link className="button" to="/login" state={{ from: location.pathname + location.search }}>Log in or sign up</Link>
      </div>
    );
  }

  const order = {
    itemId: item.id, quantity, date, showtime, seats, address, referral: referral.trim(),
    lines: item.type === "food" ? cart.lines.map(({ name, qty }) => ({ name, qty })) : undefined,
    guests: guests.split(",").map((g) => g.trim()).filter(Boolean),
  };

  async function refreshQuote() {
    setError("");
    try {
      setPrice(await api("/bookings/quote", { method: "POST", body: order }));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function next() {
    if (step === 0) {
      if (isMovie && !showtime) return setError("Choose a showtime");
      if (isMovie && !seats.length) return setError("Choose at least one seat");
      setError("");
      return setStep(1);
    }
    if (item.type === "food" && address.trim().length < 8) return setError("Enter your full delivery address");
    if (await refreshQuote()) setStep(2);
  }

  async function pay(e) {
    e.preventDefault();
    setError("");
    const demo = price.total > 0 && config.payments === "demo";
    if (demo) {
      const problem = validatePayment(method, payment);
      if (problem) return setError(problem);
    }
    setBusy(true);
    try {
      // Card details are never sent to our server.
      const result = await api("/bookings", { method: "POST", body: order });
      let booking = result.booking;
      if (result.order) {
        try {
          const response = await payWithRazorpay(config.razorpayKeyId, result.order, user, item.name);
          booking = (await api(`/bookings/${booking.id}/verify`, { method: "POST", body: response })).booking;
        } catch (err) {
          await api(`/bookings/${booking.id}/cancel`, { method: "POST" }).catch(() => {});
          throw err;
        }
      }
      if (item.type === "food") cart.clear();
      track("purchase", { value: booking.total, currency: "INR", transaction_id: booking.id });
      reload();
      navigate(`/confirmation/${booking.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const field = (key, clean = (v) => v) => ({ value: payment[key], onChange: (e) => setPayment({ ...payment, [key]: clean(e.target.value) }) });
  const digits = (max) => (v) => v.replace(/\D/g, "").slice(0, max);

  return (
    <div className="container narrow">
      <h1>{actionLabel[item.type]}: {item.name}</h1>
      <ol className="steps" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className={i <= step ? "done" : ""} aria-current={i === step ? "step" : undefined}>{s}</li>
        ))}
      </ol>

      {step === 0 && (
        <div className="panel form">
          {isMovie && (
            <>
              <label>Date
                <input type="date" value={date} min={localDate()} max={localDate(new Date(Date.now() + 29 * 86400000))} onChange={(e) => e.target.value && setDate(e.target.value)} />
              </label>
              <div className="row">
                {item.showtimes.map((s) => (
                  <button type="button" key={s} className={`button small ${showtime === s ? "" : "ghost"}`} aria-pressed={showtime === s} disabled={new Date(`${date}T${s}:00+05:30`) < Date.now()} onClick={() => setShowtime(s)}>{s}</button>
                ))}
              </div>
              {showtime && (<><SeatMap taken={taken} selected={seats} onToggle={toggleSeat} /><p>Selected: {seats.join(", ") || "none"}</p></>)}
            </>
          )}
          {item.type === "food" && cart.lines.map((l) => (
            <p key={l.name}>{l.qty} × {l.name} <strong>₹{l.qty * l.price}</strong></p>
          ))}
          {!isMovie && item.type !== "food" && (
            <>
              <p>{formatDate(item.date)} {item.time || item.schedule} • {item.venue}</p>
              <div className="row">
                <strong>Places</strong>
                <button type="button" className="icon-button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
                <output>{quantity}</output>
                <button type="button" className="icon-button" onClick={() => setQuantity((q) => Math.min(10, item.available ?? 10, q + 1))} aria-label="Increase">+</button>
              </div>
              <p className="hint">Book 5 or more together for 8% off.</p>
            </>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="panel form">
          <p>Booking for {user.name} ({user.email})</p>
          {item.type === "food" ? (
            <label>Delivery address<textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, sector" /></label>
          ) : (
            <label>Names of friends joining (optional, comma separated)<input value={guests} onChange={(e) => setGuests(e.target.value)} /></label>
          )}
          <label>Referral code (optional)<input value={referral} onChange={(e) => setReferral(e.target.value.toUpperCase())} /></label>
        </div>
      )}

      {step === 2 && price && config && (
        <form className="panel form" onSubmit={pay}>
          <h2>Order summary</h2>
          <p className="row between"><span>Subtotal ({price.quantity})</span><strong>₹{price.subtotal}</strong></p>
          {price.discounts.map((d) => (
            <p key={d.label} className="row between"><span>{d.label}</span><strong>−₹{d.amount}</strong></p>
          ))}
          {price.fee > 0 && <p className="row between"><span>Delivery fee</span><strong>₹{price.fee}</strong></p>}
          <p className="row between total"><span>Total</span><strong>{item.price === null ? "Price TBA (pay at venue)" : formatPrice(price.total)}</strong></p>

          {price.total > 0 && config.payments === "razorpay" && <p>You will pay securely in the Razorpay window.</p>}
          {price.total > 0 && config.payments === "demo" && (
            <>
              <p className="hint">Demo payment: no money is charged. Do not enter a real card. Try 4111111111111111.</p>
              <div className="row">
                <button type="button" className={`button small ${method === "card" ? "" : "ghost"}`} aria-pressed={method === "card"} onClick={() => setMethod("card")}>💳 Card</button>
                <button type="button" className={`button small ${method === "upi" ? "" : "ghost"}`} aria-pressed={method === "upi"} onClick={() => setMethod("upi")}>📱 UPI</button>
              </div>
              {method === "card" ? (
                <>
                  <label>Name on card<input {...field("cardName")} autoComplete="off" /></label>
                  <label>Card number<input {...field("cardNumber", digits(16))} inputMode="numeric" autoComplete="off" /></label>
                  <div className="two">
                    <label>Expiry<input {...field("expiry", (v) => digits(4)(v).replace(/(\d{2})(\d)/, "$1/$2"))} placeholder="MM/YY" /></label>
                    <label>CVV<input type="password" {...field("cvv", digits(4))} inputMode="numeric" autoComplete="off" /></label>
                  </div>
                </>
              ) : (
                <label>UPI ID<input {...field("upiId")} placeholder="name@oksbi" /></label>
              )}
            </>
          )}
          <button className="button" disabled={busy}>{busy ? "Processing…" : price.total > 0 ? "Pay & confirm" : "Confirm booking"}</button>
        </form>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      <div className="row between">
        <button className="button ghost" disabled={busy} onClick={() => (step ? (setError(""), setStep(step - 1)) : navigate(-1))}>← Back</button>
        {step < 2 && <button className="button" onClick={next}>Continue →</button>}
      </div>
    </div>
  );
}
