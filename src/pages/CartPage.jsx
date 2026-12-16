import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setQty, removeFromCart, clearCart, addBooking } from "../store/slices";
import { useDocumentTitle } from "../hooks";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ConfirmDialog, EmptyState, Field, ProgressSteps } from "../components/ui";
import PaymentForm from "../components/shared/PaymentForm";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import { formatDateTime, rupee } from "../utils/format";
import { validate, required, phone } from "../utils/validators";

function useTotals() {
  const cart = useSelector((s) => s.cart);
  const subtotal = cart.reduce((a, l) => a + l.price * l.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  return { cart, subtotal, tax, total: subtotal + tax };
}

function Totals({ subtotal, tax, total }) {
  return (
    <dl className="summary-lines">
      <div><dt>Subtotal</dt><dd>{rupee(subtotal)}</dd></div>
      <div><dt>GST (5%)</dt><dd>{rupee(tax)}</dd></div>
      <div className="total"><dt>Total</dt><dd>{rupee(total)}</dd></div>
    </dl>
  );
}

export function CartPage() {
  useDocumentTitle("Your cart");
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useAuth();
  const totals = useTotals();
  const [confirm, setConfirm] = useState(false);
  const { cart } = totals;
  const bookings = useSelector((s) => s.bookings);

  const restaurantId = cart[0]?.restaurantId;
  const userReservations = useMemo(() => {
    if (!restaurantId || !user) return [];
    return bookings.filter(
      (b) =>
        b.userEmail === user.email &&
        b.itemId === restaurantId &&
        b.status === "confirmed" &&
        (b.bookingType === "reservation" || b.isReservation || (b.itemType === "food" && !b.lines))
    );
  }, [bookings, user, restaurantId]);

  const activeReservation = userReservations[0] || null;

  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: "Cart" }]} />
      <h1>Your dine-in cart</h1>
      {cart.length === 0 ? (
        <EmptyState
          icon="🍽️"
          title="Your cart is empty"
          text="Reserve a table at any restaurant to pre-order dishes for dine-in."
          action={<Link className="btn btn-primary" to="/category/food">Browse restaurants</Link>}
        />
      ) : (
        <div className="booking-layout">
          <section className="panel">
            <div className="cart-head">
              <h2>From <Link to={`/item/${cart[0].restaurantId}`}>{cart[0].restaurantName}</Link></h2>
              <button className="text-btn danger" onClick={() => setConfirm(true)}>Clear cart</button>
            </div>

            {activeReservation ? (
              <div style={{ background: "var(--bg-alt)", padding: "12px 16px", borderRadius: "12px", margin: "14px 0", border: "1px solid var(--line)" }}>
                <span className="chip chip-soft" style={{ marginBottom: "6px" }}>🍽️ Linked Table Reservation</span>
                <p style={{ margin: 0, fontSize: "0.88rem", fontWeight: 600 }}>
                  Reservation #{activeReservation.id} · {formatDateTime(activeReservation.when)} · {activeReservation.guests || activeReservation.quantity || 2} Guests
                </p>
                <small className="muted">{activeReservation.seatingPreference || "Standard Indoor"} · Strictly dine-in only</small>
              </div>
            ) : (
              <div style={{ background: "color-mix(in srgb, var(--err) 8%, var(--surface))", padding: "14px 16px", borderRadius: "12px", margin: "14px 0", border: "1px solid var(--err)" }}>
                <p style={{ margin: "0 0 8px", fontSize: "0.9rem", color: "var(--err)", fontWeight: 700 }}>
                  ⚠️ Table Reservation Required
                </p>
                <p style={{ margin: "0 0 10px", fontSize: "0.85rem", color: "var(--muted)" }}>
                  Food ordering is strictly dine-in only. You must have an active table reservation at {cart[0].restaurantName} before placing an order.
                </p>
                <Link to={`/book/${cart[0].restaurantId}`} className="btn btn-sm btn-primary">
                  Reserve a Table Now
                </Link>
              </div>
            )}

            <ul className="cart-list">
              {cart.map((l) => (
                <li key={l.menuId}>
                  <div>
                    <h4><span className={`veg-dot inline ${l.veg ? "veg" : "nonveg"}`} /> {l.name}</h4>
                    <span className="muted">{rupee(l.price)} each · Dine-in</span>
                  </div>
                  <div className="stepper">
                    <button aria-label={`Decrease ${l.name}`} onClick={() => dispatch(setQty({ menuId: l.menuId, qty: l.qty - 1 }))}>−</button>
                    <output>{l.qty}</output>
                    <button aria-label={`Increase ${l.name}`} onClick={() => dispatch(setQty({ menuId: l.menuId, qty: l.qty + 1 }))}>+</button>
                  </div>
                  <strong>{rupee(l.price * l.qty)}</strong>
                  <button className="icon-btn" aria-label={`Remove ${l.name}`} onClick={() => { dispatch(removeFromCart(l.menuId)); toast.info(`${l.name} removed`); }}>🗑</button>
                </li>
              ))}
            </ul>
            <Link to={`/item/${cart[0].restaurantId}#menu`} className="text-btn">+ Add more dishes</Link>
          </section>

          <aside className="panel summary">
            <h3>Dine-in Order Summary</h3>
            <Totals {...totals} />
            <p className="notice" style={{ fontSize: "0.85rem", marginTop: "12px" }}>
              🍽️ Dishes will be prepared fresh and served at your reserved table.
            </p>
            {activeReservation ? (
              <Link to="/checkout" className="btn btn-primary btn-lg btn-block">Proceed to Dine-in Checkout →</Link>
            ) : (
              <Link to={`/book/${cart[0].restaurantId}`} className="btn btn-primary btn-lg btn-block">Reserve a Table to Order →</Link>
            )}
          </aside>
        </div>
      )}
      <ConfirmDialog open={confirm} danger title="Clear your cart?" message="All items will be removed from your cart." confirmLabel="Clear cart" onClose={() => setConfirm(false)} onConfirm={() => { dispatch(clearCart()); toast.info("Cart cleared"); }} />
    </div>
  );
}

export function CheckoutPage() {
  useDocumentTitle("Dine-in Checkout");
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const totals = useTotals();
  const { cart } = totals;
  const bookings = useSelector((s) => s.bookings);

  const [step, setStep] = useState(0);
  const [a, setA] = useState({ name: user?.name || "", phone: user?.phone || "", notes: "" });
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);

  const restaurantId = cart[0]?.restaurantId;
  const userReservations = useMemo(() => {
    if (!restaurantId || !user) return [];
    return bookings.filter(
      (b) =>
        b.userEmail === user.email &&
        b.itemId === restaurantId &&
        b.status === "confirmed" &&
        (b.bookingType === "reservation" || b.isReservation || (b.itemType === "food" && !b.lines))
    );
  }, [bookings, user, restaurantId]);

  const linkedReservation = userReservations[0];

  if (cart.length === 0 && !paying) {
    return (
      <div className="page">
        <EmptyState
          icon="🍽️"
          title="Nothing to check out"
          text="Your dine-in cart is empty."
          action={<Link className="btn btn-primary" to="/category/food">Browse restaurants</Link>}
        />
      </div>
    );
  }

  if (!linkedReservation && !paying) {
    return (
      <div className="page">
        <EmptyState
          icon="⚠️"
          title="Table Reservation Required"
          text={`You must have an active table reservation at ${cart[0]?.restaurantName || "the restaurant"} before ordering food. Food ordering is strictly dine-in only.`}
          action={<Link className="btn btn-primary" to={`/book/${restaurantId}`}>Reserve a Table First</Link>}
        />
      </div>
    );
  }

  const set = (k) => (e) => { setA((x) => ({ ...x, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: "" })); };
  const next = (e) => {
    e.preventDefault();
    const errs = validate(a, { name: required("Name"), phone });
    setErrors(errs);
    if (!Object.keys(errs).length) setStep(1);
  };

  const pay = (paymentMethod) => {
    setPaying(true);
    setTimeout(() => {
      const action = dispatch(addBooking({
        itemId: cart[0].restaurantId,
        itemTitle: cart[0].restaurantName,
        itemType: "food",
        bookingType: "dinein_order",
        isDineInOrder: true,
        reservationId: linkedReservation.id,
        reservationWhen: linkedReservation.when,
        image: linkedReservation.image || "",
        city: linkedReservation.city || "",
        venue: linkedReservation.venue || cart[0].restaurantName,
        when: linkedReservation.when,
        timeSlot: linkedReservation.timeSlot,
        lines: cart,
        quantity: cart.reduce((n, l) => n + l.qty, 0),
        subtotal: totals.subtotal,
        fee: totals.tax,
        total: totals.total,
        paymentMethod,
        userEmail: user.email,
        attendee: { name: a.name, phone: a.phone },
        specialRequest: a.notes,
      }));
      dispatch(clearCart());
      toast.success("Dine-in order placed! Linked to your table reservation 🎉");
      navigate(`/confirmation/${action.payload.id}`, { replace: true });
    }, 1400);
  };

  return (
    <div className="page booking">
      <Breadcrumbs trail={[{ label: "Cart", to: "/cart" }, { label: "Dine-in Checkout" }]} />
      <ProgressSteps steps={["Cart", "Dine-in Details", "Payment"]} current={step + 1} />
      <div className="booking-layout">
        <section className="panel">
          {step === 0 ? (
            <form onSubmit={next} noValidate>
              <h2>Dine-in details</h2>
              <p className="muted">Your order is linked to your confirmed table reservation at {cart[0]?.restaurantName}.</p>

              <div className="panel" style={{ background: "var(--bg-alt)", margin: "14px 0 20px" }}>
                <h4 style={{ margin: "0 0 10px", fontSize: "0.98rem" }}>🍽️ Linked Table Reservation</h4>
                <dl className="facts compact">
                  <div><dt>Reservation ID</dt><dd><strong>{linkedReservation.id}</strong></dd></div>
                  <div><dt>Restaurant</dt><dd>{cart[0]?.restaurantName}</dd></div>
                  <div><dt>Dining Time</dt><dd>{formatDateTime(linkedReservation.when)}</dd></div>
                  <div><dt>Party Size</dt><dd>{linkedReservation.guests || linkedReservation.quantity || 2} Guest{(linkedReservation.guests || linkedReservation.quantity || 2) > 1 ? "s" : ""}</dd></div>
                  <div><dt>Seating Area</dt><dd>{linkedReservation.seatingPreference || "Standard Indoor"}</dd></div>
                  <div><dt>Service Type</dt><dd>Strictly Dine-in Only</dd></div>
                </dl>
              </div>

              <div className="form-stack">
                <div className="form-row">
                  <Field label="Guest name" value={a.name} onChange={set("name")} error={errors.name} autoComplete="name" />
                  <Field label="Mobile number" inputMode="tel" value={a.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" placeholder="9876543210" />
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  label="Kitchen / Dining instructions (Optional)"
                  value={a.notes}
                  onChange={set("notes")}
                  placeholder="e.g. Serve starters first, dietary notes, high chair needed"
                />
              </div>
              <div className="step-nav">
                <Link to="/cart" className="btn btn-ghost">← Back to cart</Link>
                <button className="btn btn-primary">Continue to payment →</button>
              </div>
            </form>
          ) : (
            <>
              <h2>Payment</h2>
              <p className="muted">Pre-ordering dine-in food for Table Reservation #{linkedReservation.id} at {cart[0]?.restaurantName}</p>
              <PaymentForm total={totals.total} loading={paying} onPay={pay} payLabel={`Pay ${rupee(totals.total)} & Place Dine-in Order`} />
              {!paying && <button className="btn btn-ghost" onClick={() => setStep(0)}>← Edit details</button>}
            </>
          )}
        </section>
        <aside className="panel summary">
          <h3>{cart[0]?.restaurantName}</h3>
          <p className="muted" style={{ fontSize: "0.85rem", marginTop: "-6px" }}>Reservation #{linkedReservation?.id}</p>
          <ul className="mini-lines">{cart.map((l) => <li key={l.menuId}><span>{l.qty} × {l.name}</span><span>{rupee(l.price * l.qty)}</span></li>)}</ul>
          <Totals {...totals} />
        </aside>
      </div>
    </div>
  );
}
