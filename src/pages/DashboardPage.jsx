import { useMemo, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { cancelBooking, clearFavorites, clearBookings, clearReviews, clearCart, deleteReview, updateReview } from "../store/slices";
import { useAuth } from "../context/AuthContext";
import { usePreferences } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { useCatalog, useDocumentTitle } from "../hooks";
import { ALL_CITIES, categoryByType, cities } from "../data/constants";
import { ConfirmDialog, EmptyState, Field, Img, Modal, StarInput, Stars, Tabs } from "../components/ui";
import ItemCard from "../components/shared/ItemCard";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import AddToCalendarModal from "../components/shared/AddToCalendarModal";
import { formatDate, formatDateTime, initials, rupee } from "../utils/format";
import { validate, required, phone } from "../utils/validators";

/* ---------- layout with nested routes ---------- */
export function DashboardLayout() {
  useDocumentTitle("Dashboard");
  const { user } = useAuth();
  const links = [["/dashboard", "👤 Profile", true], ["/favorites", "♥ Favorites"], ["/dashboard/bookings", "🎟️ Bookings"], ["/dashboard/reviews", "⭐ Reviews"], ["/dashboard/settings", "⚙ Settings"]];
  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: "Dashboard" }]} />
      <div className="dash">
        <aside className="dash-side">
          <div className="dash-user">
            <span className="avatar lg">{user.avatar !== "🙂" ? user.avatar : initials(user.name)}</span>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
          <nav aria-label="Dashboard">
            {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}
          </nav>
        </aside>
        <section className="dash-main"><Outlet /></section>
      </div>
    </div>
  );
}

/* ---------- profile ---------- */
const AVATARS = ["🙂", "😎", "🤩", "🦁", "🐼", "🦊", "🎧", "🎨", "🧘", "🍕"];

export function ProfileTab() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const items = useCatalog();
  const favs = useSelector((s) => s.favorites);
  const bookings = useSelector((s) => s.bookings).filter((b) => b.userEmail === user.email);
  const reviews = useSelector((s) => s.reviews).filter((r) => r.userEmail === user.email);
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "", bio: user.bio || "", avatar: user.avatar || "🙂" });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: "" })); };
  const stats = [["♥", favs.filter((id) => items.some((i) => i.id === id)).length, "Favorites"], ["🎟️", bookings.filter((b) => b.status === "confirmed").length, "Active bookings"], ["⭐", reviews.length, "Reviews"], ["🗓", formatDate(user.joinedAt, { month: "short", year: "numeric" }), "Member since"]];

  const save = (e) => {
    e.preventDefault();
    const errs = validate(form, { name: required("Name"), phone: (v) => (v ? phone(v) : "") });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateProfile({ ...form, name: form.name.trim() });
    toast.success("Profile updated");
  };

  return (
    <>
      <h1>My profile</h1>
      <div className="stat-grid">{stats.map(([i, v, l]) => <div className="stat" key={l}><span aria-hidden="true">{i}</span><strong>{v}</strong><small>{l}</small></div>)}</div>
      <form className="panel form-stack" onSubmit={save} noValidate>
        <fieldset className="avatar-picker">
          <legend>Avatar</legend>
          {AVATARS.map((a) => <button type="button" key={a} aria-pressed={form.avatar === a} className={form.avatar === a ? "active" : ""} onClick={() => setForm((f) => ({ ...f, avatar: a }))}>{a}</button>)}
        </fieldset>
        <div className="form-row">
          <Field label="Full name" value={form.name} onChange={set("name")} error={errors.name} />
          <Field label="Email" value={user.email} disabled hint="Email can't be changed." readOnly />
        </div>
        <Field label="Mobile number" inputMode="tel" value={form.phone} onChange={set("phone")} error={errors.phone} placeholder="Optional" />
        <Field as="textarea" rows={3} label="Bio" value={form.bio} onChange={set("bio")} maxLength={160} hint={`${form.bio.length}/160`} placeholder="Tell us what you love doing in the Tricity" />
        <div><button className="btn btn-primary">Save changes</button></div>
      </form>
    </>
  );
}

/* ---------- favorites ---------- */
export function FavoritesTab() {
  const dispatch = useDispatch();
  const toast = useToast();
  const items = useCatalog();
  const favIds = useSelector((s) => s.favorites);
  const [confirm, setConfirm] = useState(false);
  const favs = useMemo(() => favIds.map((id) => items.find((i) => i.id === id)).filter(Boolean), [favIds, items]);
  return (
    <>
      <div className="dash-title"><h1>Favorites</h1>{favs.length > 0 && <button className="text-btn danger" onClick={() => setConfirm(true)}>Clear all</button>}</div>
      {favs.length === 0 ? (
        <EmptyState icon="♡" title="No favorites yet" text="Tap the heart on anything you love and it'll show up here." action={<Link to="/explore" className="btn btn-primary">Discover things to love</Link>} />
      ) : (
        <div className="card-grid two">{favs.map((i, n) => <ItemCard key={i.id} item={i} index={n} />)}</div>
      )}
      <ConfirmDialog open={confirm} danger title="Remove all favorites?" message={`This removes ${favs.length} saved item(s).`} confirmLabel="Remove all" onClose={() => setConfirm(false)} onConfirm={() => { dispatch(clearFavorites()); toast.info("Favorites cleared"); }} />
    </>
  );
}

/* ---------- bookings ---------- */
export function BookingsTab() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const toast = useToast();
  const all = useSelector((s) => s.bookings).filter((b) => b.userEmail === user.email);
  const [tab, setTab] = useState("upcoming");
  const [cancelId, setCancelId] = useState(null);
  const [calBooking, setCalBooking] = useState(null);
  const now = Date.now();
  const groups = {
    upcoming: all.filter((b) => b.status === "confirmed" && new Date(b.when).getTime() >= now - 36e5),
    past: all.filter((b) => b.status === "confirmed" && new Date(b.when).getTime() < now - 36e5),
    cancelled: all.filter((b) => b.status === "cancelled"),
  };
  const list = groups[tab];
  return (
    <>
      <h1>My bookings</h1>
      <Tabs tabs={[{ id: "upcoming", label: "Upcoming", badge: groups.upcoming.length }, { id: "past", label: "Past", badge: groups.past.length }, { id: "cancelled", label: "Cancelled", badge: groups.cancelled.length }]} active={tab} onChange={setTab}>
        {list.length === 0 ? (
          <EmptyState icon="🎟️" title={`No ${tab} bookings`} text="When you book something, it'll appear here." action={<Link to="/explore" className="btn btn-primary">Find something to do</Link>} />
        ) : (
          <ul className="booking-list">
            {list.map((b) => {
              const cat = categoryByType(b.itemType);
              const isReservation = b.bookingType === "reservation" || b.isReservation || (b.itemType === "food" && !b.lines);
              const isFoodOrder = b.itemType === "food" && Boolean(b.lines?.length);
              return (
                <li key={b.id} className="booking-row" style={{ "--c": cat.color }}>
                  <Img src={b.image} alt="" type={b.itemType} />
                  <div className="booking-info">
                    <span className="chip chip-soft">
                      {isReservation ? "🍽️ Table Reservation" : isFoodOrder ? "🍽️ Dine-in Order" : `${cat.emoji} ${cat.short}`}
                    </span>
                    <h3><Link to={`/item/${b.itemId}`}>{b.itemTitle}</Link></h3>
                    <p className="muted">{formatDateTime(b.when)}{b.venue && ` · ${b.venue}`}</p>
                    <p className="muted">
                      {isReservation
                        ? `${b.guests || b.quantity} guest(s) · ${b.seatingPreference || "Standard Indoor"} · ${b.total > 0 ? rupee(b.total) : "Free"} · Confirmed · ${b.id}`
                        : isFoodOrder
                        ? `Dine-in Order · ${b.quantity} item(s) · ${rupee(b.total)}${b.reservationId ? ` · Table Res: ${b.reservationId}` : ""} · Confirmed · ${b.id}`
                        : `${b.quantity} ticket(s)${b.seats?.length ? ` · Seats ${b.seats.join(", ")}` : ""} · ${b.total ? rupee(b.total) : "Free"} · ${b.id}`}
                    </p>
                  </div>
                  <div className="booking-actions">
                    <Link className="btn btn-sm btn-ghost" to={`/confirmation/${b.id}`}>
                      {isReservation ? "View reservation" : isFoodOrder ? "View order" : "View ticket"}
                    </Link>
                    {!isFoodOrder && b.status === "confirmed" && (
                      <button className="btn btn-sm btn-ghost" onClick={() => setCalBooking(b)}>
                        📅 Add to calendar
                      </button>
                    )}
                    {tab === "upcoming" && (
                      <button className="btn btn-sm btn-danger-ghost" onClick={() => setCancelId(b.id)}>
                        {isReservation ? "Cancel reservation" : "Cancel"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Tabs>
      <ConfirmDialog open={!!cancelId} danger title="Cancel this booking?" message="This can't be undone. Your refund (if any) will be processed in 3–5 days." confirmLabel="Cancel booking" onClose={() => setCancelId(null)} onConfirm={() => { dispatch(cancelBooking(cancelId)); toast.info("Booking cancelled"); }} />
      {calBooking && (
        <AddToCalendarModal
          open={!!calBooking}
          onClose={() => setCalBooking(null)}
          event={{
            id: calBooking.id,
            itemId: calBooking.itemId,
            title: (calBooking.bookingType === "reservation" || calBooking.isReservation)
              ? `Table Reservation at ${calBooking.itemTitle}`
              : calBooking.itemTitle,
            start: calBooking.when,
            venue: calBooking.venue,
            city: calBooking.city,
            location: `${calBooking.venue}, ${calBooking.city}`,
            image: calBooking.image,
            description: (calBooking.bookingType === "reservation" || calBooking.isReservation)
              ? `Table reservation for ${calBooking.guests || calBooking.quantity} guests at ${calBooking.itemTitle}. Reservation ID: ${calBooking.id}`
              : `Booking ${calBooking.id}`,
          }}
        />
      )}
    </>
  );
}

/* ---------- reviews ---------- */
export function ReviewsTab() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const toast = useToast();
  const mine = useSelector((s) => s.reviews).filter((r) => r.userEmail === user.email);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const save = () => {
    if (editing.comment.trim().length < 10) return setError("Write at least 10 characters.");
    dispatch(updateReview({ id: editing.id, rating: editing.rating, comment: editing.comment.trim() }));
    setEditing(null); setError(""); toast.success("Review updated");
  };
  return (
    <>
      <h1>My reviews</h1>
      {mine.length === 0 ? (
        <EmptyState icon="⭐" title="You haven't reviewed anything yet" text="Share your experience on any item page." action={<Link to="/explore" className="btn btn-primary">Browse</Link>} />
      ) : (
        <ul className="review-list panel">
          {mine.map((r) => (
            <li key={r.id} className="review">
              <div className="review-main">
                <div className="review-top"><strong><Link to={`/item/${r.itemId}`}>{r.itemTitle}</Link></strong><span className="muted">{formatDate(r.date, { day: "numeric", month: "short", year: "numeric" })}{r.edited && " · edited"}</span></div>
                <Stars value={r.rating} /><p>{r.comment}</p>
                <div className="review-actions"><button className="text-btn" onClick={() => { setError(""); setEditing({ ...r }); }}>Edit</button><button className="text-btn danger" onClick={() => setDeleting(r)}>Delete</button></div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit review" footer={<><button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>}>
        {editing && <div className="form-stack"><StarInput value={editing.rating} onChange={(rating) => setEditing((e) => ({ ...e, rating }))} /><Field as="textarea" rows={4} aria-label="Review text" value={editing.comment} error={error} onChange={(e) => setEditing((x) => ({ ...x, comment: e.target.value }))} /></div>}
      </Modal>
      <ConfirmDialog open={!!deleting} danger title="Delete review?" message="This permanently removes your review." confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { dispatch(deleteReview(deleting.id)); toast.info("Review deleted"); }} />
    </>
  );
}

/* ---------- settings ---------- */
function Switch({ checked, onChange, label, hint }) {
  return (
    <label className="switch-row">
      <span><strong>{label}</strong><small>{hint}</small></span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}

export function SettingsTab() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, setTheme, city, setCity } = usePreferences();
  const dispatch = useDispatch();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const prefs = user.prefs || { notifications: true, newsletter: false };
  const setPref = (k) => (v) => { updateProfile({ prefs: { ...prefs, [k]: v } }); toast.success("Preference saved"); };

  const wipe = () => {
    [clearFavorites, clearBookings, clearReviews, clearCart].forEach((a) => dispatch(a()));
    toast.info("All your saved data was cleared");
  };

  return (
    <>
      <h1>Settings</h1>
      <div className="panel">
        <h3>Preferences</h3>
        <Switch checked={prefs.notifications} onChange={setPref("notifications")} label="Booking notifications" hint="Reminders before your events and classes." />
        <Switch checked={prefs.newsletter} onChange={setPref("newsletter")} label="Weekend picks newsletter" hint="A curated list every Thursday." />
        <Switch checked={theme === "dark"} onChange={(v) => setTheme(v ? "dark" : "light")} label="Dark mode" hint="Easier on the eyes at night." />
        <Field as="select" label="Default location" value={city} onChange={(e) => { setCity(e.target.value); toast.success(`Default location: ${e.target.value}`); }}>
          {[ALL_CITIES, ...cities].map((c) => <option key={c}>{c}</option>)}
        </Field>
      </div>
      <div className="panel danger-zone">
        <h3>Danger zone</h3>
        <p className="muted">Clear favorites, bookings, reviews and cart stored on this device.</p>
        <div className="cta-actions left">
          <button className="btn btn-danger" onClick={() => setConfirm(true)}>Clear my data</button>
          <button className="btn btn-ghost" onClick={() => { logout(); toast.info("Logged out"); }}>Log out</button>
        </div>
      </div>
      <ConfirmDialog open={confirm} danger title="Clear all data?" message="Favorites, bookings, reviews and your cart will be permanently removed from this device." confirmLabel="Clear everything" onClose={() => setConfirm(false)} onConfirm={wipe} />
    </>
  );
}
