import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useClickOutside, useReveal } from "../../hooks";
import { categoryByType } from "../../data/constants";

/* =====================================================
   REUSABLE UI KIT
===================================================== */

/* ---------- Image with graceful fallback ---------- */
export function Img({ src, alt, type, className = "", ...rest }) {
  const [failed, setFailed] = useState(false);
  const cat = categoryByType(type);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return (
      <div className={`img-fallback ${className}`} style={{ "--c": cat?.color || "#14919b" }} role="img" aria-label={alt}>
        <span>{cat?.emoji || "✨"}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className={className} onError={() => setFailed(true)} {...rest} />;
}

/* ---------- Fade-in on scroll ---------- */
export function Reveal({ children, delay = 0, as: Tag = "div", className = "" }) {
  const [ref, shown] = useReveal();
  return (
    <Tag ref={ref} className={`reveal ${shown ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/* ---------- Stars ---------- */
export function Stars({ value = 0, size = "1em" }) {
  return (
    <span className="stars" style={{ fontSize: size }} role="img" aria-label={`${value} out of 5 stars`}>
      <span className="stars-bg">★★★★★</span>
      <span className="stars-fg" style={{ width: `${(value / 5) * 100}%` }}>★★★★★</span>
    </span>
  );
}

export function StarInput({ value, onChange, label = "Your rating" }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-input" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={n <= (hover || value) ? "on" : ""}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

/* ---------- Modal (portal, ESC, focus, scroll lock) ---------- */
export function Modal({ open, onClose, title, children, footer, size = "md" }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={ref}>
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", danger, onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Keep it</button>
          <button className={`btn ${danger ? "btn-danger" : "btn-primary"}`} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}

/* ---------- Tabs (accessible, keyboard arrows) ---------- */
export function Tabs({ tabs, active, onChange, children }) {
  const id = useId();
  const onKey = (e) => {
    const i = tabs.findIndex((t) => t.id === active);
    if (e.key === "ArrowRight") onChange(tabs[(i + 1) % tabs.length].id);
    if (e.key === "ArrowLeft") onChange(tabs[(i - 1 + tabs.length) % tabs.length].id);
  };
  return (
    <div className="tabs">
      <div className="tab-list" role="tablist" onKeyDown={onKey}>
        {tabs.map((t) => (
          <button key={t.id} role="tab" id={`${id}-${t.id}`} aria-selected={active === t.id} aria-controls={`${id}-panel`} tabIndex={active === t.id ? 0 : -1} className={active === t.id ? "active" : ""} onClick={() => onChange(t.id)}>
            {t.label}
            {t.badge != null && <span className="tab-badge">{t.badge}</span>}
          </button>
        ))}
      </div>
      <div className="tab-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${active}`}>{children}</div>
    </div>
  );
}

/* ---------- Dropdown menu ---------- */
export function Dropdown({ trigger, children, align = "right", label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false));
  return (
    <div className="dropdown" ref={ref}>
      <button className="dropdown-trigger" aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        {trigger}
      </button>
      {open && (
        <div className={`dropdown-menu align-${align}`} role="menu" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}

/* ---------- Form fields (controlled + reusable) ---------- */
export function Field({ label, error, hint, as = "input", children, id: idProp, ...props }) {
  const gen = useId();
  const id = idProp || gen;
  const Tag = as;
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      {label && <label htmlFor={id}>{label}</label>}
      <Tag id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...props}>
        {children}
      </Tag>
      {hint && !error && <small className="field-hint">{hint}</small>}
      {error && <small className="field-error" id={`${id}-err`} role="alert">{error}</small>}
    </div>
  );
}

/* ---------- Loading / empty / skeleton ---------- */
export const Spinner = ({ label = "Loading…" }) => (
  <div className="spinner-wrap" role="status"><div className="loader" /><span>{label}</span></div>
);

export function CardSkeleton({ count = 6 }) {
  return (
    <div className="card-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="sk sk-img" />
          <div className="sk sk-line w60" />
          <div className="sk sk-line" />
          <div className="sk sk-line w40" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = "🔎", title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty-state error-state" role="alert">
      <div className="empty-icon" aria-hidden="true">⚠️</div>
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {onRetry && <button className="btn btn-primary" onClick={onRetry}>↻ Try again</button>}
    </div>
  );
}

/* ---------- Booking progress ---------- */
export function ProgressSteps({ steps, current }) {
  return (
    <ol className="progress-steps" aria-label="Booking progress">
      {steps.map((s, i) => (
        <li key={s} className={i < current ? "done" : i === current ? "current" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="step-dot">{i < current ? "✓" : i + 1}</span>
          <span className="step-label">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Pagination ---------- */
export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const list = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-ghost" disabled={page === 1} onClick={() => onChange(page - 1)}>← Prev</button>
      {list.map((n, i) => (
        <span key={n} className="pg-wrap">
          {i > 0 && n - list[i - 1] > 1 && <span className="pg-gap">…</span>}
          <button className={`pg ${n === page ? "active" : ""}`} aria-current={n === page ? "page" : undefined} onClick={() => onChange(n)}>{n}</button>
        </span>
      ))}
      <button className="btn btn-ghost" disabled={page === pages} onClick={() => onChange(page + 1)}>Next →</button>
    </nav>
  );
}

/* ---------- Section heading ---------- */
export function SectionHead({ eyebrow, title, action }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}
