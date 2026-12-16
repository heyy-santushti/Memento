import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addBooking } from "../store/slices";
import { useCatalog, useDocumentTitle } from "../hooks";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { categoryByType } from "../data/constants";
import { Img, ProgressSteps, Field } from "../components/ui";
import PaymentForm from "../components/shared/PaymentForm";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import { formatDate, rupee, startOfDay, calculateReservationFee } from "../utils/format";
import { validate, required, email, phone } from "../utils/validators";
import NotFoundPage from "./NotFoundPage";

const ROWS = ["A", "B", "C", "D", "E", "F"];
const COLS = 8;
const tierOf = (row) => (row <= 1 ? { name: "Classic", extra: 0 } : row <= 4 ? { name: "Premium", extra: 70 } : { name: "Recliner", extra: 140 });

function takenSeats(seed) {
  const taken = new Set();
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  for (let i = 0; i < 14; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    taken.add(`${ROWS[h % ROWS.length]}${((h >> 8) % COLS) + 1}`);
  }
  return taken;
}

const MAX = { event: 10, workshop: 5, class: 4, food: 12 };
const FIRST_STEP = { movie: "Showtime", event: "Tickets", workshop: "Seats", class: "Batch", food: "Table & Time" };

const DINING_TIMES = [
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM",
  "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM", "10:00 PM"
];

const SEATING_OPTIONS = [
  { id: "Standard Indoor", label: "Indoor (AC)", icon: "🪑", desc: "Main dining room" },
  { id: "Outdoor Terrace", label: "Outdoor Terrace", icon: "🌿", desc: "Al fresco breeze" },
  { id: "Rooftop View", label: "Rooftop View", icon: "✨", desc: "City skyline view" },
  { id: "Window Side", label: "Window Side", icon: "🪟", desc: "Natural light" },
  { id: "Quiet Corner", label: "Quiet Corner / Booth", icon: "🥂", desc: "Intimate seating" },
];

export default function BookingPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const items = useCatalog();
  const item = items.find((i) => i.id === id);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const isFood = item?.type === "food";
  const isMovie = item?.type === "movie";

  useDocumentTitle(item ? (isFood ? `Reserve a Table at ${item.title}` : `Book ${item.title}`) : "Book");

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = startOfDay(); d.setDate(d.getDate() + i); return d; }), []);
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState({
    day: 0,
    time: params.get("time") || (item?.type === "food" ? "7:30 PM" : ""),
    seats: [],
    qty: 1,
    guests: 2,
    seating: "Standard Indoor",
    specialRequest: "",
    batch: item?.batches?.[0] || "",
  });
  const [who, setWho] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);

  if (!item) return <NotFoundPage message="That experience couldn't be found." />;
  if (item.price == null && !isFood) return <Navigate to={`/item/${item.id}`} replace />;

  const cat = categoryByType(item.type);
  const resFeeInfo = isFood ? calculateReservationFee(item, sel.guests) : null;
  const free = isFood ? resFeeInfo.isFree : item.price === 0;

  const steps = isMovie
    ? [FIRST_STEP.movie, "Seats", "Payment"]
    : isFood
    ? (free ? [FIRST_STEP.food, "Guest Details & Confirm"] : [FIRST_STEP.food, "Guest details", "Payment"])
    : free
    ? [FIRST_STEP[item.type], "Your details"]
    : [FIRST_STEP[item.type], "Your details", "Payment"];

  const taken = isMovie ? takenSeats(`${item.id}${sel.day}${sel.time}`) : new Set();
  const seatPrice = (seat) => item.price + tierOf(ROWS.indexOf(seat[0])).extra;
  const subtotal = isMovie
    ? sel.seats.reduce((a, s) => a + seatPrice(s), 0)
    : isFood
    ? resFeeInfo.fee
    : item.price * sel.qty;
  const fee = free ? 0 : isFood ? 0 : Math.round(subtotal * 0.05);
  const total = subtotal + fee;
  const count = isMovie ? sel.seats.length : isFood ? sel.guests : sel.qty;

  const toggleSeat = (seat) =>
    setSel((s) => {
      if (s.seats.includes(seat)) return { ...s, seats: s.seats.filter((x) => x !== seat) };
      if (s.seats.length >= 8) { toast.error("You can book up to 8 seats at a time."); return s; }
      return { ...s, seats: [...s.seats, seat].sort() };
    });

  const goNext = () => {
    if (step === 0) {
      if (isMovie && !sel.time) return toast.error("Please pick a showtime.");
      if (isFood && !sel.time) return toast.error("Please pick a preferred reservation time.");
      return setStep(1);
    }
    if (step === 1) {
      if (isMovie) {
        if (!sel.seats.length) return toast.error("Select at least one seat.");
        return setStep(2);
      }
      const errs = validate(who, { name: required("Name"), email, phone });
      setErrors(errs);
      if (Object.keys(errs).length) return;
      if (isFood && free) return finishReservation("Free Reservation");
      if (free) return finish("Free registration");
      return setStep(2);
    }
  };

  const finishReservation = (paymentMethod = "Instant Table Reservation") => {
    setPaying(true);
    setTimeout(() => {
      const when = new Date(days[sel.day].getTime());
      if (sel.time) {
        const [t, ap] = sel.time.split(" ");
        let [h, m] = t.split(":").map(Number);
        if (ap === "PM" && h !== 12) h += 12;
        if (ap === "AM" && h === 12) h = 0;
        when.setHours(h, m, 0, 0);
      }

      const action = dispatch(
        addBooking({
          itemId: item.id,
          itemTitle: item.title,
          itemType: "food",
          bookingType: "reservation",
          isReservation: true,
          image: item.image,
          city: item.city,
          venue: item.venue,
          when: when.toISOString(),
          timeSlot: sel.time,
          guests: sel.guests,
          quantity: sel.guests,
          seatingPreference: sel.seating,
          specialRequest: sel.specialRequest?.trim() || "",
          subtotal: resFeeInfo.fee,
          fee: 0,
          total: resFeeInfo.fee,
          paymentMethod: resFeeInfo.isFree ? "Free Reservation" : paymentMethod,
          reservationPricing: resFeeInfo,
          userEmail: user.email,
          attendee: who,
        })
      );
      toast.success(resFeeInfo.isFree ? "Table reserved successfully! 🎉" : "Table reserved and fee paid! 🎉");
      navigate(`/confirmation/${action.payload.id}`, { replace: true });
    }, 1200);
  };

  const finish = (paymentMethod) => {
    setPaying(true);
    setTimeout(() => {
      const when = isMovie ? new Date(days[sel.day].getTime()) : new Date(item.date);
      if (isMovie) {
        const [t, ap] = sel.time.split(" ");
        let [h, m] = t.split(":").map(Number);
        if (ap === "PM" && h !== 12) h += 12;
        if (ap === "AM" && h === 12) h = 0;
        when.setHours(h, m, 0, 0);
      }
      const action = dispatch(
        addBooking({
          itemId: item.id, itemTitle: item.title, itemType: item.type, image: item.image, city: item.city, venue: item.venue,
          when: when.toISOString(), seats: isMovie ? sel.seats : [], batch: item.type === "class" ? sel.batch : "",
          quantity: count, subtotal, fee, total, paymentMethod, userEmail: user.email, attendee: isMovie ? { name: user.name, email: user.email } : who,
        })
      );
      toast.success("Booking confirmed! 🎉");
      navigate(`/confirmation/${action.payload.id}`, { replace: true });
    }, 1400);
  };

  const setW = (k) => (e) => { setWho((w) => ({ ...w, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: "" })); };

  return (
    <div className="page booking" style={{ "--c": cat.color }}>
      <Breadcrumbs trail={[{ label: cat.short, to: `/category/${cat.slug}` }, { label: item.title, to: `/item/${item.id}` }, { label: isFood ? "Reserve Table" : "Book" }]} />
      <ProgressSteps steps={steps} current={step} />

      <div className="booking-layout">
        <section className="panel" aria-live="polite">
          {/* STEP 0 - RESTAURANT TABLE RESERVATION */}
          {step === 0 && isFood && (
            <>
              <h2>Reserve a Table at {item.title}</h2>
              <p className="muted">📍 {item.venue}, {item.city} · Choose your date, preferred time and party size.</p>

              <h3 style={{ marginTop: "18px", fontSize: "1.05rem" }}>1. Select Date</h3>
              <div className="chip-picker" role="radiogroup" aria-label="Reservation Date">
                {days.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={sel.day === i}
                    className={`pick ${sel.day === i ? "active" : ""}`}
                    onClick={() => setSel((s) => ({ ...s, day: i }))}
                  >
                    <small>{i === 0 ? "Today" : formatDate(d, { weekday: "short" })}</small>
                    <strong>{d.getDate()}</strong>
                    <small>{formatDate(d, { month: "short" })}</small>
                  </button>
                ))}
              </div>

              <h3 style={{ marginTop: "18px", fontSize: "1.05rem" }}>2. Preferred Time Slot</h3>
              <div className="chip-picker" role="radiogroup" aria-label="Preferred Time">
                {DINING_TIMES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={sel.time === t}
                    className={`pick wide ${sel.time === t ? "active" : ""}`}
                    onClick={() => setSel((s) => ({ ...s, time: t }))}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <h3 style={{ marginTop: "18px", fontSize: "1.05rem" }}>3. Number of Guests</h3>
              <Stepper
                label="Party size"
                value={sel.guests}
                max={MAX.food}
                onChange={(guests) => setSel((s) => ({ ...s, guests, qty: guests }))}
              />

              <h3 style={{ marginTop: "20px", fontSize: "1.05rem" }}>4. Seating Preference (Optional)</h3>
              <div className="radio-cards" role="radiogroup" aria-label="Seating Preference">
                {SEATING_OPTIONS.map((sp) => (
                  <label key={sp.id} className={sel.seating === sp.id ? "active" : ""}>
                    <input
                      type="radio"
                      name="seating"
                      checked={sel.seating === sp.id}
                      onChange={() => setSel((s) => ({ ...s, seating: sp.id }))}
                    />
                    <span>
                      {sp.icon} <strong>{sp.label}</strong>
                      <small className="muted" style={{ display: "block", fontSize: "0.82rem", marginTop: "2px" }}>{sp.desc}</small>
                    </span>
                  </label>
                ))}
              </div>

              <div className="field" style={{ marginTop: "16px" }}>
                <label htmlFor="special-requests">Special Requests / Occasion (Optional)</label>
                <input
                  id="special-requests"
                  type="text"
                  value={sel.specialRequest}
                  onChange={(e) => setSel((s) => ({ ...s, specialRequest: e.target.value }))}
                  placeholder="e.g. Birthday celebration, anniversary, booth seating, high chair"
                />
              </div>
            </>
          )}

          {/* STEP 0 - MOVIES */}
          {step === 0 && isMovie && (
            <>
              <h2>Choose date & showtime</h2>
              <div className="chip-picker" role="radiogroup" aria-label="Date">
                {days.map((d, i) => (
                  <button key={i} role="radio" aria-checked={sel.day === i} className={`pick ${sel.day === i ? "active" : ""}`} onClick={() => setSel((s) => ({ ...s, day: i, seats: [] }))}>
                    <small>{i === 0 ? "Today" : formatDate(d, { weekday: "short" })}</small><strong>{d.getDate()}</strong><small>{formatDate(d, { month: "short" })}</small>
                  </button>
                ))}
              </div>
              <div className="chip-picker" role="radiogroup" aria-label="Showtime">
                {item.showtimes.map((t) => (
                  <button key={t} role="radio" aria-checked={sel.time === t} className={`pick wide ${sel.time === t ? "active" : ""}`} onClick={() => setSel((s) => ({ ...s, time: t, seats: [] }))}>{t}</button>
                ))}
              </div>
            </>
          )}

          {/* STEP 0 - CLASSES */}
          {step === 0 && !isMovie && !isFood && item.type === "class" && (
            <>
              <h2>Choose your batch</h2>
              <div className="radio-cards" role="radiogroup" aria-label="Batch">
                {item.batches.map((b) => (
                  <label key={b} className={sel.batch === b ? "active" : ""}>
                    <input type="radio" name="batch" checked={sel.batch === b} onChange={() => setSel((s) => ({ ...s, batch: b }))} /> 🗓 {b}
                  </label>
                ))}
              </div>
              <Stepper label="Participants" value={sel.qty} max={MAX.class} onChange={(qty) => setSel((s) => ({ ...s, qty }))} />
            </>
          )}

          {/* STEP 0 - EVENTS & WORKSHOPS */}
          {step === 0 && !isMovie && !isFood && (item.type === "event" || item.type === "workshop") && (
            <>
              <h2>{item.type === "event" ? "How many tickets?" : "How many seats?"}</h2>
              <Stepper label={item.type === "event" ? "Tickets" : "Seats"} value={sel.qty} max={MAX[item.type]} onChange={(qty) => setSel((s) => ({ ...s, qty }))} />
              <p className="muted">{free ? "Free entry — just register your spot." : `${rupee(item.price)} per ${item.type === "event" ? "ticket" : "seat"}`}</p>
            </>
          )}

          {/* STEP 1 - RESTAURANT GUEST DETAILS & CONFIRM */}
          {step === 1 && isFood && (
            <>
              <h2>Guest details & confirmation</h2>
              <p className="muted">Who should we hold the table for? Confirmation details will be sent here.</p>
              <div className="form-stack">
                <Field label="Guest name" value={who.name} onChange={setW("name")} error={errors.name} autoComplete="name" />
                <div className="form-row">
                  <Field label="Email address" type="email" value={who.email} onChange={setW("email")} error={errors.email} autoComplete="email" />
                  <Field label="Mobile number" inputMode="tel" value={who.phone} onChange={setW("phone")} error={errors.phone} autoComplete="tel" placeholder="9876543210" />
                </div>
              </div>

              <div className="panel" style={{ marginTop: "22px", background: "var(--bg-alt)" }}>
                <h4 style={{ margin: "0 0 10px", fontSize: "1rem" }}>Reservation Overview</h4>
                <dl className="facts compact">
                  <div><dt>Restaurant</dt><dd>{item.title}</dd></div>
                  <div><dt>Location</dt><dd>{item.venue}, {item.city}</dd></div>
                  <div><dt>Date & Time</dt><dd>{formatDate(days[sel.day])} at {sel.time}</dd></div>
                  <div><dt>Party Size</dt><dd>{sel.guests} Guest{sel.guests > 1 ? "s" : ""}</dd></div>
                  <div><dt>Seating</dt><dd>{sel.seating}</dd></div>
                  {sel.specialRequest && <div><dt>Special Request</dt><dd>{sel.specialRequest}</dd></div>}
                  <div><dt>{resFeeInfo.label}</dt><dd>{resFeeInfo.isFree ? "Free" : resFeeInfo.unitText}</dd></div>
                  <div><dt>Total Amount</dt><dd><strong>{resFeeInfo.isFree ? "₹0 (Free)" : rupee(resFeeInfo.fee)}</strong></dd></div>
                </dl>
              </div>

              {resFeeInfo.isFree ? (
                <p className="notice" style={{ marginTop: "18px" }}>
                  ✓ <strong>Complimentary Table Reservation</strong>: Instant confirmation saved to your Memento profile. No deposit or advance fee required.
                </p>
              ) : (
                <p className="notice" style={{ marginTop: "18px" }}>
                  💳 <strong>{resFeeInfo.label}</strong>: {rupee(resFeeInfo.fee)} ({resFeeInfo.unitText}). This secures your table booking. Food and beverages are billed separately at the restaurant.
                </p>
              )}
            </>
          )}

          {/* STEP 1 - MOVIES */}
          {step === 1 && isMovie && (
            <>
              <h2>Pick your seats</h2>
              <div className="screen" aria-hidden="true">SCREEN</div>
              <div className="seat-map" role="group" aria-label="Seat map">
                {ROWS.map((r, ri) => (
                  <div className="seat-row" key={r}>
                    <span className="row-label">{r}</span>
                    {Array.from({ length: COLS }, (_, c) => {
                      const seat = `${r}${c + 1}`;
                      const isTaken = taken.has(seat);
                      const on = sel.seats.includes(seat);
                      return (
                        <button key={seat} disabled={isTaken} aria-pressed={on} aria-label={`Seat ${seat}, ${tierOf(ri).name}, ${rupee(seatPrice(seat))}${isTaken ? ", taken" : ""}`} className={`seat tier-${tierOf(ri).name.toLowerCase()} ${on ? "selected" : ""}`} onClick={() => toggleSeat(seat)}>{c + 1}</button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="seat-legend">
                <span><i className="seat sample" /> Classic {rupee(item.price)}</span>
                <span><i className="seat sample tier-premium" /> Premium {rupee(item.price + 70)}</span>
                <span><i className="seat sample tier-recliner" /> Recliner {rupee(item.price + 140)}</span>
                <span><i className="seat sample selected" /> Selected</span>
                <span><i className="seat sample taken" /> Taken</span>
              </div>
            </>
          )}

          {/* STEP 1 - EVENT / WORKSHOP / CLASS DETAILS */}
          {step === 1 && !isMovie && !isFood && (
            <>
              <h2>Your details</h2>
              <p className="muted">We'll send your confirmation here.</p>
              <div className="form-stack">
                <Field label="Full name" value={who.name} onChange={setW("name")} error={errors.name} autoComplete="name" />
                <div className="form-row">
                  <Field label="Email" type="email" value={who.email} onChange={setW("email")} error={errors.email} autoComplete="email" />
                  <Field label="Mobile number" inputMode="tel" value={who.phone} onChange={setW("phone")} error={errors.phone} autoComplete="tel" placeholder="9876543210" />
                </div>
              </div>
            </>
          )}

          {/* STEP 2 - PAYMENT (PAID MOVIES / EVENTS / WORKSHOPS / CLASSES / RESTAURANT FEES) */}
          {step === 2 && !isFood && (
            <>
              <h2>Payment</h2>
              <PaymentForm total={total} loading={paying} onPay={finish} />
            </>
          )}

          {step === 2 && isFood && (
            <>
              <h2>Confirm & Pay {resFeeInfo.label}</h2>
              <p className="muted">
                Amount payable to confirm table reservation at {item.title}: <strong>{rupee(total)}</strong> ({resFeeInfo.unitText}).
              </p>
              <PaymentForm
                total={total}
                loading={paying}
                onPay={(method) => finishReservation(method)}
                payLabel={`Pay ${rupee(total)} & Confirm Reservation`}
              />
            </>
          )}

          {/* NAVIGATION BUTTONS */}
          {step === 0 && (
            <div className="step-nav">
              <Link className="btn btn-ghost" to={`/item/${item.id}`}>← Cancel</Link>
              <button className="btn btn-primary" onClick={goNext}>
                {isFood ? "Continue to Guest Details →" : "Continue →"}
              </button>
            </div>
          )}

          {step === 1 && isFood && free && (
            <div className="step-nav">
              <button className="btn btn-ghost" disabled={paying} onClick={() => setStep(0)}>← Back to Table & Time</button>
              <button className="btn btn-primary btn-lg" disabled={paying} onClick={goNext}>
                {paying ? <><span className="btn-spin" /> Confirming Reservation…</> : "Confirm Reservation"}
              </button>
            </div>
          )}

          {step === 1 && isFood && !free && (
            <div className="step-nav">
              <button className="btn btn-ghost" disabled={paying} onClick={() => setStep(0)}>← Back to Table & Time</button>
              <button className="btn btn-primary btn-lg" disabled={paying} onClick={goNext}>
                Continue to Payment ({rupee(total)}) →
              </button>
            </div>
          )}

          {step === 1 && !isFood && (
            <div className="step-nav">
              <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
              <button className="btn btn-primary" disabled={paying} onClick={goNext}>
                {free && !isMovie ? (paying ? "Registering…" : "Confirm registration") : "Continue →"}
              </button>
            </div>
          )}

          {step === 2 && !paying && (
            <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
          )}
        </section>

        {/* SUMMARY ASIDE */}
        <aside className="panel summary" aria-label={isFood ? "Reservation summary" : "Order summary"}>
          <div className="summary-item">
            <Img src={item.image} alt="" type={item.type} />
            <div>
              <h3>{item.title}</h3>
              <p className="muted">📍 {item.venue}, {item.city}</p>
            </div>
          </div>
          <dl className="summary-lines">
            {isFood ? (
              <>
                <div><dt>Reservation Date</dt><dd>{formatDate(days[sel.day])}</dd></div>
                <div><dt>Preferred Time</dt><dd>{sel.time || "Select time"}</dd></div>
                <div><dt>Party Size</dt><dd>{sel.guests} Guest{sel.guests > 1 ? "s" : ""}</dd></div>
                <div><dt>Seating Area</dt><dd>{sel.seating}</dd></div>
                {sel.specialRequest && <div><dt>Special Request</dt><dd>{sel.specialRequest}</dd></div>}
                <div>
                  <dt>{resFeeInfo.label || "Reservation Fee"}</dt>
                  <dd>{resFeeInfo.isFree ? "Free" : resFeeInfo.unitText}</dd>
                </div>
                <div style={{ opacity: 0.85 }}>
                  <dt>Est. Dining Cost</dt>
                  <dd className="muted">{item.priceLabel}</dd>
                </div>
                <div className="total">
                  <dt>Total Amount</dt>
                  <dd>{resFeeInfo.isFree ? "₹0 (Free)" : rupee(total)}</dd>
                </div>
              </>
            ) : (
              <>
                {isMovie && sel.time && <div><dt>Showtime</dt><dd>{formatDate(days[sel.day])} · {sel.time}</dd></div>}
                {!isMovie && item.date && item.type !== "class" && <div><dt>Date</dt><dd>{formatDate(item.date)}</dd></div>}
                {item.type === "class" && <div><dt>Batch</dt><dd>{sel.batch}</dd></div>}
                {isMovie && <div><dt>Seats</dt><dd>{sel.seats.join(", ") || "—"}</dd></div>}
                <div><dt>{isMovie ? "Tickets" : "Quantity"}</dt><dd>{count}</dd></div>
                <div><dt>Subtotal</dt><dd>{rupee(subtotal)}</dd></div>
                <div><dt>Convenience fee</dt><dd>{rupee(fee)}</dd></div>
                <div className="total"><dt>Total</dt><dd>{free ? "Free" : rupee(total)}</dd></div>
              </>
            )}
          </dl>
          {isFood && (
            <p className="notice" style={{ marginTop: "14px", fontSize: "0.85rem" }}>
              ⚡ Instant table confirmation. Food and beverages are billed separately at the restaurant.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

function Stepper({ label, value, max, onChange }) {
  return (
    <div className="stepper-row">
      <span>{label}</span>
      <div className="stepper">
        <button type="button" aria-label={`Decrease ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}
