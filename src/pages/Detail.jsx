import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/auth";
import { useCart, useFavorites, useItems } from "../context/data";
import { useToast } from "../context/ui";
import Img from "../components/Img";
import Modal from "../components/Modal";
import Stars from "../components/Stars";
import ShareButtons from "../components/ShareButtons";
import { ActionButton } from "../components/ItemCard";
import { formatDate, imageOf, priceLabel } from "../utils/format";
import { useSeo } from "../hooks";

function Extra({ item }) {
  const cart = useCart();
  const [trailer, setTrailer] = useState(false);

  if (item.type === "food") {
    return (
      <section>
        <h2>Menu</h2>
        <p>Open {item.hours}</p>
        <ul className="menu">
          {item.menu.map((d) => (
            <li key={d.name}>
              <span>{d.name}</span>
              <strong>₹{d.price}</strong>
              <button className="button small" onClick={() => cart.add(item, d)}>Add to cart</button>
            </li>
          ))}
        </ul>
        {cart.count > 0 && <Link className="button" to="/cart">View cart ({cart.count}) • ₹{cart.subtotal}</Link>}
      </section>
    );
  }
  if (item.type === "movie") {
    return (
      <section>
        <h2>Showtimes</h2>
        <div className="row">
          {item.showtimes.map((s) => (
            <Link key={s} className="button ghost small" to={`/book/${item.id}?time=${s}`}>{s}</Link>
          ))}
        </div>
        {item.cast && (<><h2>Cast</h2><p>{item.cast}</p></>)}
        {item.trailer && <button className="button ghost" onClick={() => setTrailer(true)}>▶ Watch trailer</button>}
        {trailer && (
          <Modal title={`${item.name} trailer`} onClose={() => setTrailer(false)}>
            <iframe className="video" title={`${item.name} trailer`} allow="autoplay; encrypted-media; fullscreen"
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.trailer)}?autoplay=1`} />
          </Modal>
        )}
      </section>
    );
  }
  if (item.type === "event") {
    return (
      <section>
        {item.lineup && (<><h2>Line-up</h2><ul>{item.lineup.map((a) => <li key={a}>{a}</li>)}</ul></>)}
        <h2>Venue</h2>
        <p>{item.venue}, {item.location}, {item.city}</p>
        {item.faq && (
          <>
            <h2>FAQ</h2>
            {item.faq.map((f) => (
              <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </>
        )}
      </section>
    );
  }
  const list = item.type === "workshop" ? item.syllabus : item.curriculum;
  return (
    <section>
      {item.schedule && (<><h2>Schedule</h2><p>{item.schedule}</p></>)}
      {list && (<><h2>{item.type === "workshop" ? "Syllabus" : "Curriculum"}</h2><ol>{list.map((s) => <li key={s}>{s}</li>)}</ol></>)}
      {item.materials && (<><h2>Materials</h2><p>{item.materials}</p></>)}
      {item.instructor && (<><h2>Instructor: {item.instructor}</h2><p>{item.bio}</p></>)}
    </section>
  );
}

function Reviews({ itemId, onChange }) {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [reviews, setReviews] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const load = useCallback(
    () => api(`/items/${itemId}`, { fresh: true }).then((d) => setReviews(d.reviews)).catch(() => setReviews([])),
    [itemId],
  );
  useEffect(() => {
    load();
  }, [load]);

  const mine = reviews?.find((r) => r.userId === user?.id);
  useEffect(() => {
    setRating(mine?.rating || 0);
    setComment(mine?.comment || "");
  }, [mine?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e) {
    e.preventDefault();
    if (!rating) return toast("Choose a star rating first", "error");
    try {
      await api("/me/reviews", { method: "POST", body: { itemId, rating, comment } });
      toast("Review saved");
      load();
      onChange();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function remove(id) {
    try {
      await api(`/me/reviews/${id}`, { method: "DELETE" });
      setRating(0);
      setComment("");
      toast("Review deleted");
      load();
      onChange();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <section>
      <h2>Ratings & reviews</h2>
      {user ? (
        <form className="form" onSubmit={submit}>
          <Stars value={rating} onChange={setRating} />
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a review" maxLength={500} aria-label="Review" />
          <button className="button">{mine ? "Update review" : "Post review"}</button>
        </form>
      ) : (
        <p><Link to="/login" state={{ from: location.pathname }}>Log in</Link> to rate and review.</p>
      )}
      {reviews === null ? <p>Loading reviews…</p> : reviews.length === 0 ? <p>No reviews yet.</p> : reviews.map((r) => (
        <div key={r.id} className="panel review">
          <strong>{r.userName}</strong> <span className="rating">{"★".repeat(r.rating)}</span> <small>{formatDate(r.date)}</small>
          <p>{r.comment}</p>
          {r.userId === user?.id && <button className="link" onClick={() => remove(r.id)}>Delete</button>}
        </div>
      ))}
    </section>
  );
}

export default function Detail() {
  const { id } = useParams();
  const { items, loading, reload } = useItems();
  const { ids, toggle } = useFavorites();
  const item = items.find((i) => i.id === id);
  useSeo(item?.name, item?.description);

  if (loading) return <div className="container"><div className="panel skeleton tall" /></div>;
  if (!item) {
    return <div className="state"><h2>This listing is no longer available</h2><Link className="button" to="/explore">Explore</Link></div>;
  }
  const liked = ids.includes(item.id);
  const soldOut = item.available === 0;

  return (
    <div className="container detail">
      <Img className="detail-image" src={imageOf(item)} alt={item.name} />
      <div className="row between">
        <div>
          <p className="eyebrow">{item.category}</p>
          <h1>{item.name}</h1>
        </div>
        <button className={`heart static ${liked ? "liked" : ""}`} onClick={() => toggle(item.id)} aria-pressed={liked} aria-label="Wishlist">
          {liked ? "♥" : "♡"}
        </button>
      </div>
      <div className="facts">
        <div><span>Date</span><strong>{formatDate(item.date)}</strong></div>
        <div><span>Location</span><strong>{item.location}, {item.city}</strong></div>
        <div><span>Price</span><strong>{priceLabel(item)}</strong></div>
        <div><span>Rating</span><strong>{item.rating ? `★ ${item.rating}` : "New"}</strong></div>
        {item.available != null && <div><span>Live availability</span><strong>{soldOut ? "Sold out" : `${item.available} of ${item.capacity} left`}</strong></div>}
      </div>
      <p>{item.description}</p>
      <div className="row">
        {item.type !== "food" && !soldOut && <ActionButton item={item} />}
        <a className="button ghost" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.venue || item.name}, ${item.location}, ${item.city}`)}`} target="_blank" rel="noreferrer">
          Directions
        </a>
      </div>
      {item.external && <p className="hint">Source: {item.source}. Tickets and entry are handled by the organiser, not by Memento.</p>}
      <ShareButtons url={window.location.href} title={item.name} />
      <Extra item={item} />
      <Reviews itemId={item.id} onChange={reload} />
    </div>
  );
}
