/*
  Mini project: a small, tested set of dashboard components.
  Used by the user dashboard and the admin analytics screen.
*/
import React, { memo } from "react";
import { formatDate, formatPrice } from "../../utils/format";

export const StatCard = memo(function StatCard({ label, value, hint }) {
  return (
    <div className="stat panel">
      <span>{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </div>
  );
});

export function BarChart({ title, data, format = String }) {
  const entries = Object.entries(data);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  return (
    <figure className="panel chart">
      <figcaption>{title}</figcaption>
      {entries.length === 0 && <p>No data yet.</p>}
      {entries.map(([name, value]) => (
        <div key={name} className="bar">
          <span>{name}</span>
          <div><i style={{ width: `${(value / max) * 100}%` }} /></div>
          <b>{format(value)}</b>
        </div>
      ))}
    </figure>
  );
}

const STATUS = { confirmed: "Confirmed", pending_payment: "Payment pending", cancelled: "Cancelled", refunding: "Refunding", refunded: "Refunded" };

export function StatusPill({ status }) {
  return <span className={`pill ${status}`}>{STATUS[status] || status}</span>;
}

export function BookingsTable({ bookings, actions, empty = "No bookings here." }) {
  if (!bookings.length) return <p className="state">{empty}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>ID</th><th>What</th><th>When</th><th>Qty</th><th>Total</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.title}{b.userEmail && actions?.showUser && <small>{b.userEmail}</small>}</td>
              <td>{formatDate(b.date)} {b.showtime}</td>
              <td>{b.seats?.length ? b.seats.join(", ") : b.quantity}</td>
              <td>{formatPrice(b.total)}</td>
              <td>
                <StatusPill status={b.status} />
                {b.orderStatus && b.status === "confirmed" && <small>{b.orderStatus.replace(/_/g, " ")}</small>}
              </td>
              <td><div className="row">{actions?.render(b)}</div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
