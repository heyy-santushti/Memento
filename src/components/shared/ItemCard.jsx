import { memo } from "react";
import { Link } from "react-router-dom";
import { Img, Stars } from "../ui";
import FavoriteButton from "./FavoriteButton";
import { categoryByType } from "../../data/constants";
import { formatDate, formatTime } from "../../utils/format";

export const ctaLabel = (item) =>
  ({
    food: "Reserve a Table",
    movie: "Book Tickets",
    event: "Book Tickets",
    workshop: "Book Experience",
    class: "Book Experience",
  }[item.type] || "Book Now");

function metaFor(item) {
  switch (item.type) {
    case "food": {
      const resText = !item.reservationPricing || item.reservationPricing.model === "free" || !item.reservationPricing.rate
        ? "Free table reservation"
        : item.reservationPricing.model === "flat"
        ? `₹${item.reservationPricing.rate} table fee`
        : `₹${item.reservationPricing.rate}/guest deposit`;
      return [item.cuisine, resText, item.hours ? `🕒 ${item.hours.split("–")[0].trim()}` : null].filter(Boolean);
    }
    case "movie": return [item.genre, item.language, item.duration];
    case "event": return [`📅 ${formatDate(item.date)} · ${formatTime(item.date)}`];
    case "workshop": return [`👤 ${item.instructor}`, item.level, `📅 ${formatDate(item.date)}`];
    case "class": return [`👤 ${item.instructor}`, item.level, `🗓 ${item.schedule}`];
    default: return [];
  }
}

function ItemCard({ item, index = 0 }) {
  const cat = categoryByType(item.type);
  const tba = item.price == null;
  const meta = metaFor(item);

  return (
    <article className="card" style={{ "--c": cat.color, animationDelay: `${Math.min(index, 8) * 50}ms` }}>
      <Link to={`/item/${item.id}`} className="card-media" aria-label={`View ${item.title}`}>
        <Img src={item.image} alt={item.title} type={item.type} />
        <span className="chip card-chip">{cat.emoji} {cat.short}</span>
        {item.type === "food" && <span className={`veg-dot ${item.veg ? "veg" : "nonveg"}`} title={item.veg ? "Pure vegetarian" : "Serves non-veg"} />}
        {item.live && <span className="chip live-chip">● Live</span>}
      </Link>
      <FavoriteButton item={item} className="card-heart" />

      <div className="card-body">
        <div className="card-rating">
          <Stars value={item.rating} />
          <strong>{item.rating.toFixed(1)}</strong>
          {item.reviewCount > 0 && <span className="muted">({item.reviewCount})</span>}
        </div>
        <h3 className="card-title"><Link to={`/item/${item.id}`}>{item.title}</Link></h3>
        <p className="card-meta">{meta.map((m, i) => <span key={i}>{m}</span>)}</p>
        <p className="card-venue">📍 {item.venue}, {item.city}</p>

        {item.type === "movie" && (
          <div className="showtime-row" aria-label="Showtimes">
            {item.showtimes.slice(0, 3).map((t) => <span key={t} className="showtime">{t}</span>)}
          </div>
        )}

        <div className="card-foot">
          <strong className="price">{item.priceLabel}</strong>
          <div className="card-actions">
            {tba ? (
              <button className="btn btn-sm btn-ghost" disabled>Tickets soon</button>
            ) : (
              <Link className="btn btn-sm btn-primary" to={`/book/${item.id}`}>{ctaLabel(item)}</Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(ItemCard);
