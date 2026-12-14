import React, { memo } from "react";
import { CATEGORIES } from "../config/env";
import { DEFAULT_FILTERS } from "../utils/filters";

function Select({ label, value, onChange, options }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function FilterBar({ filters, onChange, categories, areas, showType, onNearMe }) {
  const set = (key) => (value) => onChange({ [key]: key === "rating" ? Number(value) : value });
  return (
    <div className="filters" role="group" aria-label="Filters">
      {showType && (
        <Select label="Type" value={filters.type} onChange={(v) => onChange({ type: v, category: "all" })}
          options={[["all", "All types"], ...CATEGORIES.map((c) => [c.type, c.label])]} />
      )}
      <Select label="Category" value={filters.category} onChange={set("category")}
        options={[["all", "All"], ...categories.map((c) => [c, c])]} />
      <Select label="Price" value={filters.price} onChange={set("price")}
        options={[["any", "Any"], ["free", "Free"], ["under500", "Under ₹500"], ["mid", "₹500–1000"], ["high", "Above ₹1000"]]} />
      <Select label="Rating" value={filters.rating} onChange={set("rating")}
        options={[[0, "Any"], [3, "3+"], [4, "4+"], [4.5, "4.5+"]]} />
      <Select label="Date" value={filters.date} onChange={set("date")}
        options={[["any", "Any"], ["today", "Today"], ["week", "This week"], ["month", "This month"]]} />
      <Select label="Area" value={filters.area} onChange={set("area")}
        options={[["all", "All areas"], ...areas.map((a) => [a, a])]} />
      <Select label="Sort by" value={filters.sort} onChange={(v) => (v === "nearest" ? onNearMe() : onChange({ sort: v }))}
        options={[["popular", "Popularity"], ["rating", "Rating"], ["priceLow", "Price: low to high"], ["priceHigh", "Price: high to low"], ["date", "Date"], ["nearest", "Nearest to me"]]} />
      <button className="button ghost small" onClick={() => onChange(DEFAULT_FILTERS)}>
        Reset
      </button>
    </div>
  );
}

export default memo(FilterBar);
