import { useState } from "react";
import { Field } from "../ui";
import { ALL_CITIES, CATEGORIES, DATE_FILTERS, PRICE_FILTERS, RATING_FILTERS, SORT_OPTIONS, cities } from "../../data/constants";

export default function FilterPanel({ filters, setFilter, reset, showType = true, activeCount }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="filter-panel" aria-label="Filters">
      <button className="btn btn-ghost filter-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        ⚙ Filters {activeCount > 0 && <span className="nav-count">{activeCount}</span>}
      </button>

      <div className={`filter-body ${open ? "open" : ""}`}>
        {showType && (
          <div className="filter-chips" role="group" aria-label="Category">
            <button className={`pill ${filters.type === "all" ? "active" : ""}`} onClick={() => setFilter("type", "all")}>All</button>
            {CATEGORIES.map((c) => (
              <button key={c.slug} className={`pill ${filters.type === c.type ? "active" : ""}`} onClick={() => setFilter("type", c.type)}>
                {c.emoji} {c.short}
              </button>
            ))}
          </div>
        )}

        <div className="filter-grid">
          <Field as="select" label="Price" value={filters.price} onChange={(e) => setFilter("price", e.target.value)}>
            {PRICE_FILTERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field as="select" label="Rating" value={filters.rating} onChange={(e) => setFilter("rating", Number(e.target.value))}>
            {RATING_FILTERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field as="select" label="Date" value={filters.date} onChange={(e) => setFilter("date", e.target.value)}>
            {DATE_FILTERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field as="select" label="Location" value={filters.city} onChange={(e) => setFilter("city", e.target.value)}>
            {[ALL_CITIES, ...cities].map((c) => <option key={c}>{c}</option>)}
          </Field>
          <Field as="select" label="Sort by" value={filters.sort} onChange={(e) => setFilter("sort", e.target.value)}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <button className="btn btn-ghost reset-btn" onClick={reset}>↺ Reset</button>
        </div>
      </div>
    </aside>
  );
}
