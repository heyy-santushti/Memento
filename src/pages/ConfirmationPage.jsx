import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useDocumentTitle } from "../hooks";
import { categoryByType } from "../data/constants";
import { formatDateTime, rupee } from "../utils/format";
import NotFoundPage from "./NotFoundPage";
import AddToCalendarModal from "../components/shared/AddToCalendarModal";

/* decorative QR-style pattern derived from the booking id */
export function Code({ value }) {
  const seed = [...value].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);
  const cells = Array.from({ length: 49 }, (_, i) => ((Math.imul(seed ^ (i * 2654435761), 1664525) + 1013904223) >>> 0) & (1 << 9));
  return (
    <svg viewBox="0 0 7 7" className="code" role="img" aria-label={`Ticket code ${value}`}>
      {cells.map((on, i) => on ? <rect key={i} x={i % 7} y={Math.floor(i / 7)} width="1" height="1" /> : null)}
      <path d="M0 0h2v2H0zM5 0h2v2H5zM0 5h2v2H0z" fillRule="evenodd" />
    </svg>
  );
}

export default function ConfirmationPage() {
  const { bookingId } = useParams();
  const b = useSelector((s) => s.bookings.find((x) => x.id === bookingId));
  const [calOpen, setCalOpen] = useState(false);
  useDocumentTitle("Booking confirmed");
  if (!b) return <NotFoundPage message="We couldn't find that booking." />;

  const cat = categoryByType(b.itemType);
  const isReservation = b.bookingType === "reservation" || b.isReservation || (b.itemType === "food" && !b.lines);
  const isFoodOrder = b.itemType === "food" && Boolean(b.lines?.length);

  return (
    <div className="page confirm" style={{ "--c": cat.color }}>
      <div className="confirm-head">
        <div className="check-badge" aria-hidden="true">✓</div>
        <h1>
          {isReservation
            ? "Table reserved!"
            : isFoodOrder
            ? "Dine-in order placed!"
            : b.status === "cancelled"
            ? "Booking cancelled"
            : "You're all set!"}
        </h1>
        <p className="lead">
          A confirmation was sent to <strong>{b.userEmail}</strong>.
        </p>
      </div>

      <article className="ticket">
        <div className="ticket-main">
          <span className="chip">
            {isReservation ? "🍽️ Table Reservation" : isFoodOrder ? "🍽️ Dine-in Order" : `${cat.emoji} ${cat.short}`}
          </span>
          <h2>{b.itemTitle}</h2>

          <dl className="facts compact">
            <div>
              <dt>{isFoodOrder ? "Dine-in Time" : isReservation ? "Reservation Time" : "When"}</dt>
              <dd>{formatDateTime(b.when)}</dd>
            </div>
            <div>
              <dt>{isFoodOrder ? "Restaurant Location" : "Where"}</dt>
              <dd>{b.venue}{b.city && `, ${b.city}`}</dd>
            </div>
            {isFoodOrder && b.reservationId && (
              <div>
                <dt>Linked Reservation</dt>
                <dd><strong>{b.reservationId}</strong></dd>
              </div>
            )}
            {isFoodOrder && (
              <div>
                <dt>Service</dt>
                <dd>Dine-in Only</dd>
              </div>
            )}
            {isReservation && (
              <>
                <div>
                  <dt>Party Size</dt>
                  <dd>{b.guests || b.quantity} Guest{(b.guests || b.quantity) > 1 ? "s" : ""}</dd>
                </div>
                <div>
                  <dt>Seating Area</dt>
                  <dd>{b.seatingPreference || "Standard Indoor"}</dd>
                </div>
                {b.attendee?.name && (
                  <div>
                    <dt>Reserved For</dt>
                    <dd>{b.attendee.name}{b.attendee.phone ? ` · ${b.attendee.phone}` : ""}</dd>
                  </div>
                )}
                {b.specialRequest && (
                  <div>
                    <dt>Special Request</dt>
                    <dd>{b.specialRequest}</dd>
                  </div>
                )}
                <div>
                  <dt>{b.reservationPricing?.label || "Reservation Fee"}</dt>
                  <dd>
                    {b.total > 0
                      ? `${rupee(b.total)} (${b.reservationPricing?.unitText || rupee(b.total)})`
                      : "Free Reservation"}
                  </dd>
                </div>
                <div>
                  <dt>Total Amount</dt>
                  <dd>
                    <strong>{b.total > 0 ? `${rupee(b.total)} · ${b.paymentMethod || "Paid"}` : "₹0 (Free)"}</strong>
                  </dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Confirmed</dd>
                </div>
              </>
            )}
            {!isReservation && b.seats?.length > 0 && <div><dt>Seats</dt><dd>{b.seats.join(", ")}</dd></div>}
            {!isReservation && b.batch && <div><dt>Batch</dt><dd>{b.batch}</dd></div>}
            {!isReservation && (
              <div>
                <dt>{isFoodOrder ? "Items" : "Tickets"}</dt>
                <dd>{b.quantity}</dd>
              </div>
            )}
            {!isReservation && (
              <div>
                <dt>Paid</dt>
                <dd>{b.total ? rupee(b.total) : "Free"} · {b.paymentMethod}</dd>
              </div>
            )}
          </dl>

          {isReservation && (
            <p className="notice" style={{ marginTop: "14px", fontSize: "0.88rem" }}>
              ⚡ <strong>Table Holding Policy</strong>: Your table is held for 15 minutes past your reservation time. Please present this Reservation ID upon arrival.
            </p>
          )}

          {isFoodOrder && (
            <p className="notice" style={{ marginTop: "14px", fontSize: "0.88rem" }}>
              🍽️ <strong>Dine-in Order</strong>: Your food is linked to Table Reservation <strong>#{b.reservationId || b.id}</strong> and will be prepared and served at your table.
            </p>
          )}

          {b.lines && (
            <ul className="mini-lines">
              {b.lines.map((l) => (
                <li key={l.menuId}>
                  <span>{l.qty} × {l.name}</span>
                  <span>{rupee(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ticket-stub">
          <Code value={b.id} />
          <small>{isReservation ? "Reservation ID" : isFoodOrder ? "Order ID" : "Booking ID"}</small>
          <strong>{b.id}</strong>
        </div>
      </article>

      <div className="cta-actions">
        {isReservation && (
          <Link
            className="btn btn-primary"
            to={`/item/${b.itemId}?reservationId=${b.id}#menu`}
          >
            🍽️ Order Food for this Reservation
          </Link>
        )}
        {!isFoodOrder && (
          <button
            className="btn btn-ghost"
            onClick={() => setCalOpen(true)}
          >
            📅 Add to calendar
          </button>
        )}
        <button className="btn btn-ghost" onClick={() => window.print()}>🖨 Print</button>
        <Link className="btn btn-ghost" to="/dashboard/bookings">My bookings</Link>
        <Link className="btn btn-ghost" to="/explore">Keep exploring</Link>
      </div>

      <AddToCalendarModal
        open={calOpen}
        onClose={() => setCalOpen(false)}
        event={{
          id: b.id,
          itemId: b.itemId,
          title: isReservation ? `Table Reservation at ${b.itemTitle}` : b.itemTitle,
          start: b.when,
          location: `${b.venue}, ${b.city}`,
          description: isReservation
            ? `Table reservation for ${b.guests || b.quantity} guests at ${b.itemTitle}. Reservation ID: ${b.id}`
            : `Booking ${b.id}`,
        }}
      />
    </div>
  );
}
