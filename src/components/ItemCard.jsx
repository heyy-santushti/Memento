import React, { memo } from "react";
import { Link } from "react-router-dom";
import Img from "./Img";
import { useReveal } from "../hooks";
import { formatDate, imageOf, priceLabel } from "../utils/format";

function facts(item) {
  switch (item.type) {
    case "food":
      return [`${item.category} • ${item.deliveryMinutes} min delivery`, `📍 ${item.location}, ${item.city}`];
    case "movie":
      return [`${item.category} • ${item.showtimes.join(" · ")}`, `📍 ${item.venue}`];
    case "event":
      return [`${formatDate(item.date)}${item.artists ? " • " + item.artists : ""}`, `📍 ${item.venue}`];
    case "workshop":
      return [`${formatDate(item.date)} • ${item.level}`, `By ${item.instructor}`];
    default:
      return [`${item.schedule} • ${item.level}`, `By ${item.instructor}`];
  }
}

export const actionLabel = { food: "Order", movie: "Book seats", event: "Register", workshop: "Enroll", class: "Join" };

/* Listed events are booked with the organiser; everything else inside the app. */
export function ActionButton({ item, className = "button" }) {
  if (item.external) {
    return (
      <a className={className} href={item.url} target="_blank" rel="noreferrer">
        Get tickets ↗
      </a>
    );
  }
  const soldOut = item.available === 0;
  return (
    <Link className={className} to={item.type === "food" || soldOut ? `/item/${item.id}` : `/book/${item.id}`}>
      {soldOut ? "View" : actionLabel[item.type]}
    </Link>
  );
}

/*
  React.memo: the card re-renders only when its own props change
  (the callbacks passed in are stable, see useCallback in the pages).
*/
function ItemCard({ item, liked, onToggle, onQuickView, note }) {
  const [ref, shown] = useReveal();
  const [first, second] = facts(item);
  const soldOut = item.available === 0;

  return (
    <article ref={ref} className={`card reveal ${shown ? "shown" : ""}`}>
      <div className="card-media">
        <Link to={`/item/${item.id}`} aria-label={item.name} tabIndex={-1}>
          <Img src={imageOf(item)} alt="" />
        </Link>
        <span className="badge">{item.category}</span>
        <button
          className={`heart ${liked ? "liked" : ""}`}
          onClick={() => onToggle(item.id)}
          aria-pressed={liked}
          aria-label={liked ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
        >
          {liked ? "♥" : "♡"}
        </button>
      </div>
      <div className="card-body">
        <div className="card-title">
          <h3>
            <Link to={`/item/${item.id}`}>{item.name}</Link>
          </h3>
          {item.rating > 0 && <span className="rating">★ {item.rating}</span>}
        </div>
        <p>{first}</p>
        <p>{second}</p>
        {note && <p className="note">{note}</p>}
        {item.distance !== undefined && <p className="note">{item.distance.toFixed(1)} km away</p>}
        {item.available != null && <p className="note">{soldOut ? "Sold out" : `${item.available} places left`}</p>}
        <div className="card-foot">
          <strong>{priceLabel(item)}</strong>
          <div>
            {onQuickView && (
              <button className="button ghost small" onClick={() => onQuickView(item)}>
                Quick view
              </button>
            )}
            <ActionButton item={item} className="button small" />
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(ItemCard);
