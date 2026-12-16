import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../store/slices";
import { useCatalog, useDocumentTitle } from "../hooks";
import { categoryByType } from "../data/constants";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Img, Stars, Tabs, Spinner, Modal } from "../components/ui";
import FavoriteButton from "../components/shared/FavoriteButton";
import ItemCard, { ctaLabel } from "../components/shared/ItemCard";
import ReviewsSection from "../components/shared/ReviewsSection";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import { formatDateTime, rupee } from "../utils/format";
import NotFoundPage from "./NotFoundPage";
import AddToCalendarModal from "../components/shared/AddToCalendarModal";

function VegDot({ veg }) {
  return <span className={`veg-dot inline ${veg ? "veg" : "nonveg"}`} title={veg ? "Veg" : "Non-veg"} />;
}

function MenuTab({ item }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const targetReservationId = queryParams.get("reservationId");

  const cart = useSelector((s) => s.cart);
  const bookings = useSelector((s) => s.bookings);

  // Confirmed table reservations for this restaurant
  const userReservations = useMemo(() => {
    if (!user) return [];
    return bookings.filter(
      (b) =>
        b.userEmail === user.email &&
        b.itemId === item.id &&
        b.status === "confirmed" &&
        (b.bookingType === "reservation" || b.isReservation || (b.itemType === "food" && !b.lines))
    );
  }, [bookings, user, item.id]);

  const activeReservation = useMemo(() => {
    if (targetReservationId) {
      const match = userReservations.find((r) => r.id === targetReservationId);
      if (match) return match;
    }
    return userReservations[0] || null;
  }, [userReservations, targetReservationId]);

  const hasReservation = Boolean(activeReservation);

  const handleAddToCart = (m) => {
    if (!user) {
      toast.info("Please log in and reserve a table to order food.");
      navigate("/login", { state: { from: location.pathname + location.search + "#menu" } });
      return;
    }
    if (!hasReservation) {
      toast.error("Please reserve a table first before ordering food.");
      navigate(`/book/${item.id}`);
      return;
    }
    dispatch(
      addToCart({
        restaurantId: item.id,
        restaurantName: item.title,
        menuId: m.id,
        name: m.name,
        price: m.price,
        veg: m.veg,
        reservationId: activeReservation.id,
      })
    );
    toast.success(`${m.name} added to dine-in order 🍽️`);
  };

  return (
    <div id="menu">
      <div
        className="menu-header-banner"
        style={{
          background: "color-mix(in srgb, var(--c) 10%, var(--surface))",
          padding: "16px 20px",
          borderRadius: "14px",
          border: "1px solid var(--line)",
          marginBottom: "18px",
        }}
      >
        <h3 style={{ margin: "0 0 4px", fontSize: "1.05rem" }}>🍽️ Dine-in Menu</h3>
        {hasReservation ? (
          <div>
            <p className="muted" style={{ margin: "0 0 4px", fontSize: "0.88rem" }}>
              ✓ Linked to your Table Reservation <strong>#{activeReservation.id}</strong> (
              {formatDateTime(activeReservation.when)} · {activeReservation.guests || activeReservation.quantity || 2} Guests).
              Dishes are strictly dine-in and will be prepared for your table.
            </p>
          </div>
        ) : (
          <div>
            <p className="muted" style={{ margin: "0 0 10px", fontSize: "0.88rem" }}>
              Table reservation is required before ordering food. Food ordering is strictly dine-in only.
            </p>
            <Link to={`/book/${item.id}`} className="btn btn-sm btn-primary">
              Reserve a Table to Order Food
            </Link>
          </div>
        )}
      </div>
      <ul className="menu-list">
        {item.menu.map((m) => {
          const qty = cart.find((l) => l.menuId === m.id)?.qty || 0;
          return (
            <li key={m.id}>
              <div>
                <h4><VegDot veg={m.veg} /> {m.name}</h4>
                <span className="muted">{rupee(m.price)}</span>
              </div>
              <button
                className="btn btn-sm btn-ghost"
                onClick={() => handleAddToCart(m)}
              >
                {qty ? `Add more (${qty})` : "+ Add to cart"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ItemDetailPage() {
  const { id } = useParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const items = useCatalog();
  const liveStatus = useSelector((s) => s.catalog.status);
  const item = useMemo(() => items.find((i) => i.id === id), [items, id]);
  const [tab, setTab] = useState(hash === "#menu" ? "menu" : "overview");
  const [trailer, setTrailer] = useState(false);
  const [calModal, setCalModal] = useState(false);
  const cartCount = useSelector((s) => s.cart.reduce((a, l) => a + l.qty, 0));

  useDocumentTitle(item?.title);
  useEffect(() => setTab(hash === "#menu" ? "menu" : "overview"), [id, hash]);

  const similar = useMemo(() => (item ? items.filter((i) => i.type === item.type && i.id !== item.id).sort((a, b) => b.rating - a.rating).slice(0, 3) : []), [items, item]);

  if (!item) return item === undefined && id.startsWith("live-") && liveStatus === "loading" ? <Spinner label="Loading event…" /> : <NotFoundPage message="We couldn't find that experience. It may have ended or been removed." />;

  const cat = categoryByType(item.type);
  const tba = item.price == null;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: item.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard 🔗");
      }
    } catch {
      /* cancelled */
    }
  };

  const tabs = [{ id: "overview", label: "Overview" }];
  if (item.type === "food") tabs.push({ id: "menu", label: "Menu" });
  if (item.type === "movie") tabs.push({ id: "showtimes", label: "Showtimes & cast" });
  if (item.type === "event") tabs.push({ id: "lineup", label: "Lineup" }, { id: "faq", label: "FAQ" });
  if (item.type === "workshop") tabs.push({ id: "syllabus", label: "Syllabus" }, { id: "instructor", label: "Instructor" });
  if (item.type === "class") tabs.push({ id: "curriculum", label: "Curriculum" }, { id: "schedule", label: "Schedule" });
  tabs.push({ id: "reviews", label: "Reviews", badge: item.reviewCount || undefined });

  const when = item.date && item.type !== "class" && item.type !== "movie" ? formatDateTime(item.date) : null;

  return (
    <div className="page detail" style={{ "--c": cat.color }}>
      <Breadcrumbs trail={[{ label: cat.short, to: `/category/${cat.slug}` }, { label: item.title }]} />

      <div className="detail-hero">
        <Img src={item.image} alt={item.title} type={item.type} className="detail-img" loading="eager" />
        <div className="detail-hero-info">
          <span className="chip">{cat.emoji} {cat.label}</span>
          <h1>{item.title}</h1>
          <div className="detail-rating"><Stars value={item.rating} size="1.15em" /><strong>{item.rating.toFixed(1)}</strong><span className="muted">· {item.reviewCount + 3} reviews</span></div>
          <p className="detail-where">📍 {item.venue}, {item.city}{when && <> · 🗓 {when}</>}</p>
          <div className="tag-row">{(item.tags || []).map((t) => <span key={t} className="chip chip-soft">#{t}</span>)}</div>
        </div>
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <Tabs tabs={tabs} active={tab} onChange={setTab}>
            {tab === "overview" && (
              <div>
                <p className="lead">{item.description}</p>
                <dl className="facts">
                  {item.facts.map(([k, v]) => (
                    <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                {item.live && <p className="notice">Live listing sourced from The Stage Time. Details may change — check with the organiser.</p>}
              </div>
            )}
            {tab === "menu" && <MenuTab item={item} />}
            {tab === "showtimes" && (
              <div>
                <h4>Today's showtimes</h4>
                <div className="showtime-row big">{item.showtimes.map((t) => <Link key={t} className="showtime" to={`/book/${item.id}?time=${encodeURIComponent(t)}`}>{t}</Link>)}</div>
                <h4>Cast</h4>
                <ul className="cast-list">{item.cast.map((c) => <li key={c}><span className="avatar sm">{c.replace("Voices: ", "")[0]}</span>{c}</li>)}</ul>
                <button className="btn btn-ghost" onClick={() => setTrailer(true)}>▶ Watch trailer</button>
              </div>
            )}
            {tab === "lineup" && (item.lineup?.length ? <ul className="cast-list">{item.lineup.map((a) => <li key={a}><span className="avatar sm">🎤</span>{a}</li>)}</ul> : <p className="muted">Lineup will be announced soon.</p>)}
            {tab === "faq" && (item.faq?.length ? item.faq.map(([q, a]) => <details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>) : <p className="muted">No FAQs yet — contact the venue for questions.</p>)}
            {tab === "syllabus" && <><ol className="check-list">{item.syllabus.map((s) => <li key={s}>{s}</li>)}</ol><h4>What's included</h4><ul className="check-list tick">{item.materials.map((s) => <li key={s}>{s}</li>)}</ul></>}
            {tab === "instructor" && <div className="instructor"><span className="avatar lg">{item.instructor[0]}</span><div><h3>{item.instructor}</h3><p>{item.bio}</p></div></div>}
            {tab === "curriculum" && <ol className="check-list">{item.curriculum.map((s) => <li key={s}>{s}</li>)}</ol>}
            {tab === "schedule" && <><p>Choose a batch when you enroll:</p><ul className="check-list tick">{item.batches.map((b) => <li key={b}>{b}</li>)}</ul><p className="muted">Next session starts {formatDateTime(item.date)}.</p></>}
            {tab === "reviews" && <ReviewsSection item={item} />}
          </Tabs>
        </div>

        <aside className="book-card" aria-label="Booking">
          <div className="book-price">
            <small>{item.type === "food" ? "Table Reservation" : "Starting at"}</small>
            <strong>
              {item.type === "food"
                ? (!item.reservationPricing || item.reservationPricing.model === "free" || !item.reservationPricing.rate
                    ? "Free Reservation"
                    : item.reservationPricing.model === "flat"
                    ? `₹${item.reservationPricing.rate} / table`
                    : `₹${item.reservationPricing.rate} / guest deposit`)
                : item.priceLabel}
            </strong>
            {item.type === "food" && (
              <span className="muted" style={{ display: "block", fontSize: "0.85rem", marginTop: "4px" }}>
                Avg food cost: {item.priceLabel}
              </span>
            )}
          </div>
          {item.type === "food" ? (
            <>
              <button className="btn btn-primary btn-lg btn-block" onClick={() => navigate(`/book/${item.id}`)}>Reserve a Table</button>
              {cartCount > 0 ? (
                <Link to="/cart" className="btn btn-ghost btn-block">View Dine-in Cart ({cartCount})</Link>
              ) : (
                <button className="btn btn-ghost btn-block" onClick={() => { setTab("menu"); document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" }); }}>View Dine-in Menu →</button>
              )}
            </>
          ) : tba ? (
            <button className="btn btn-ghost btn-lg btn-block" disabled>Tickets will be available soon</button>
          ) : (
            <button className="btn btn-primary btn-lg btn-block" onClick={() => navigate(`/book/${item.id}`)}>{ctaLabel(item)}</button>
          )}
          <div className="book-actions">
            <FavoriteButton item={item} className="inline" />
            {item.date && (
              <button className="btn btn-ghost btn-sm" onClick={() => setCalModal(true)}>
                📅 Add to Calendar
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={share}>🔗 Share</button>
          </div>
          <ul className="book-perks">
            {item.type === "food" ? (
              <>
                <li>✓ Instant table reservation</li>
                <li>✓ Pre-order dine-in dishes</li>
                <li>✓ Free cancellation anytime</li>
              </>
            ) : (
              <>
                <li>✓ Instant confirmation</li>
                <li>✓ Free cancellation from your dashboard</li>
                <li>✓ Honest guest reviews</li>
              </>
            )}
          </ul>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="section flush">
          <h2>You might also like</h2>
          <div className="card-grid">{similar.map((s, i) => <ItemCard key={s.id} item={s} index={i} />)}</div>
        </section>
      )}

      {item.date && (
        <AddToCalendarModal
          open={calModal}
          onClose={() => setCalModal(false)}
          event={{
            id: item.id,
            itemId: item.id,
            title: item.title,
            start: item.date,
            duration: item.duration,
            venue: item.venue,
            city: item.city,
            location: `${item.venue}, ${item.city}`,
            image: item.image,
            description: item.description,
          }}
        />
      )}

      <Modal open={trailer} onClose={() => setTrailer(false)} title={`${item.title} — trailer`} size="sm" footer={<button className="btn btn-ghost" onClick={() => setTrailer(false)}>Close</button>}>
        <p>Trailers open on YouTube.</p>
        <a className="btn btn-primary" target="_blank" rel="noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(item.title + " official trailer")}`}>▶ Search trailer on YouTube</a>
      </Modal>
    </div>
  );
}
