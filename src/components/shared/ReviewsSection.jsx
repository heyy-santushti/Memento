import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addReview, updateReview, deleteReview } from "../../store/slices";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Field, Stars, StarInput, Modal, ConfirmDialog, EmptyState } from "../ui";
import { seedReviewsFor } from "../../utils/seedReviews";
import { formatDate, initials } from "../../utils/format";

/* Full CRUD: create, read, update, delete reviews */
export default function ReviewsSection({ item }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useAuth();
  const location = useLocation();
  const all = useSelector((s) => s.reviews);
  const mine = useMemo(() => all.filter((r) => r.itemId === item.id), [all, item.id]);
  const reviews = useMemo(() => [...mine, ...seedReviewsFor(item.id)], [mine, item.id]);
  const myReview = user && mine.find((r) => r.userEmail === user.email);

  const [form, setForm] = useState({ rating: 0, comment: "" });
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const avg = reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: reviews.filter((r) => r.rating === n).length }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.rating) return setError("Please choose a star rating.");
    if (form.comment.trim().length < 10) return setError("Write at least 10 characters so others find it useful.");
    dispatch(addReview({ itemId: item.id, itemTitle: item.title, itemType: item.type, userEmail: user.email, userName: user.name, rating: form.rating, comment: form.comment.trim() }));
    setForm({ rating: 0, comment: "" });
    setError("");
    toast.success("Thanks! Your review is live ⭐");
  };

  const saveEdit = () => {
    if (editing.comment.trim().length < 10) return setError("Write at least 10 characters.");
    dispatch(updateReview({ id: editing.id, rating: editing.rating, comment: editing.comment.trim() }));
    setEditing(null);
    setError("");
    toast.success("Review updated");
  };

  return (
    <section aria-labelledby="reviews-h" className="reviews">
      <h3 id="reviews-h" className="sr-only">Reviews</h3>
      <div className="review-summary">
        <div className="review-score">
          <strong>{avg.toFixed(1)}</strong>
          <Stars value={avg} size="1.2em" />
          <span className="muted">{reviews.length} reviews</span>
        </div>
        <div className="review-bars">
          {dist.map(({ n, count }) => (
            <div key={n} className="bar-row">
              <span>{n}★</span>
              <div className="bar"><i style={{ width: `${(count / reviews.length) * 100}%` }} /></div>
              <span className="muted">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {user ? (
        myReview ? (
          <p className="notice">You've already reviewed this — you can edit or delete it below.</p>
        ) : (
          <form className="review-form" onSubmit={submit} noValidate>
            <h4>Write a review</h4>
            <StarInput value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
            <Field as="textarea" rows={3} placeholder="Share your experience…" value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} aria-label="Your review" error={error} />
            <button className="btn btn-primary">Post review</button>
          </form>
        )
      ) : (
        <p className="notice">
          <Link to="/login" state={{ from: location.pathname }}>Log in</Link> to rate and review.
        </p>
      )}

      {reviews.length === 0 ? (
        <EmptyState icon="💬" title="No reviews yet" text="Be the first to share your experience." />
      ) : (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="review">
              <div className="avatar" aria-hidden="true">{initials(r.userName)}</div>
              <div className="review-main">
                <div className="review-top">
                  <strong>{r.userName}</strong>
                  {r.seeded && <span className="chip chip-soft">Verified guest</span>}
                  <span className="muted">{formatDate(r.date, { day: "numeric", month: "short", year: "numeric" })}{r.edited && " · edited"}</span>
                </div>
                <Stars value={r.rating} />
                <p>{r.comment}</p>
                {user && r.userEmail === user.email && (
                  <div className="review-actions">
                    <button className="text-btn" onClick={() => { setError(""); setEditing({ ...r }); }}>Edit</button>
                    <button className="text-btn danger" onClick={() => setDeleting(r)}>Delete</button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit your review" footer={<><button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" onClick={saveEdit}>Save changes</button></>}>
        {editing && (
          <div className="form-stack">
            <StarInput value={editing.rating} onChange={(rating) => setEditing((e) => ({ ...e, rating }))} />
            <Field as="textarea" rows={4} value={editing.comment} aria-label="Edit review" onChange={(e) => setEditing((x) => ({ ...x, comment: e.target.value }))} error={error} />
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!deleting} danger title="Delete review?" message="This permanently removes your review." confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { dispatch(deleteReview(deleting.id)); toast.info("Review deleted"); }} />
    </section>
  );
}
