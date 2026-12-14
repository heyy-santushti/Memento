import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import QRCode from "qrcode";
import { api } from "../api/client";
import { useAuth } from "../context/auth";
import { downloadIcs, googleCalendarUrl } from "../utils/calendar";
import { formatDate, formatPrice } from "../utils/format";
import { useSeo } from "../hooks";

const STEPS = ["placed", "preparing", "out_for_delivery", "delivered"];

export function OrderTracker({ status }) {
  return (
    <ol className="steps" aria-label="Order status">
      {STEPS.map((s, i) => (
        <li key={s} className={i <= STEPS.indexOf(status) ? "done" : ""} aria-current={s === status ? "step" : undefined}>
          {s.replace(/_/g, " ")}
        </li>
      ))}
    </ol>
  );
}

export default function Confirmation() {
  const { id } = useParams();
  const { ready, user, orderPing } = useAuth();
  const [booking, setBooking] = useState(null);
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");
  useSeo("Your booking");

  useEffect(() => {
    if (!user) return;
    api(`/bookings/${id}`, { fresh: true }).then((d) => setBooking(d.booking)).catch((e) => setError(e.message));
  }, [id, user?.id, orderPing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (booking && booking.type !== "food") {
      QRCode.toDataURL(JSON.stringify({ booking: booking.id, item: booking.itemId, qty: booking.quantity }), { margin: 1, width: 220 })
        .then(setQr)
        .catch(() => {});
    }
  }, [booking]);

  if (ready && !user) return <div className="state"><h2>Log in to see this booking</h2><Link className="button" to="/login" state={{ from: `/confirmation/${id}` }}>Log in</Link></div>;
  if (error) return <div className="state"><h2>{error}</h2><Link className="button" to="/">Home</Link></div>;
  if (!booking) return <div className="container"><div className="panel skeleton tall" /></div>;
  const ok = booking.status === "confirmed";

  return (
    <div className="container narrow">
      <div className="panel confirmation">
        <div className="success-icon">{ok ? "✓" : "!"}</div>
        <h1>{ok ? "You're all set!" : `Booking ${booking.status.replace("_", " ")}`}</h1>
        <p><strong>{booking.title}</strong></p>
        <p>Booking ID: <strong>{booking.id}</strong></p>
        <p>{formatDate(booking.date)} {booking.time} • {booking.venue}</p>
        {booking.seats.length > 0 && <p>Seats: {booking.seats.join(", ")}</p>}
        {booking.lines.map((l) => <p key={l.name}>{l.qty} × {l.name}</p>)}
        <p>Total: {formatPrice(booking.total)}{booking.method === "demo" ? " (demo payment)" : ""}</p>
        {booking.type === "food" && ok && <OrderTracker status={booking.orderStatus} />}
        {qr && ok && (<><img src={qr} width="220" height="220" alt={`Entry QR code for ${booking.id}`} /><p className="hint">Show this QR code at entry.</p></>)}
        {ok && booking.type !== "food" && (
          <div className="row center">
            <a className="button ghost" href={googleCalendarUrl(booking)} target="_blank" rel="noreferrer">Add to Google Calendar</a>
            <button className="button ghost" onClick={() => downloadIcs(booking)}>Download .ics</button>
          </div>
        )}
        <div className="row center">
          <Link className="button" to="/dashboard?tab=bookings">My bookings</Link>
          <Link className="button ghost" to="/">Home</Link>
        </div>
      </div>
    </div>
  );
}
