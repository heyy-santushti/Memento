import React, { memo, useState } from "react";
import { localDate } from "../utils/format";

/* Month view. Click any date; days that have something on are highlighted. */
function Calendar({ marked, selected, onSelect }) {
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  return (
    <div className="calendar panel">
      <div className="row between">
        <button className="icon-button" onClick={() => setOffset(offset - 1)} aria-label="Previous month">‹</button>
        <h3>{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h3>
        <button className="icon-button" onClick={() => setOffset(offset + 1)} aria-label="Next month">›</button>
      </div>
      <div className="calendar-grid">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <strong key={i}>{d}</strong>
        ))}
        {Array.from({ length: month.getDay() }, (_, i) => (
          <span key={"e" + i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = localDate(new Date(month.getFullYear(), month.getMonth(), i + 1));
          const has = marked.has(date);
          const classes = [date === localDate() && "today", has && "has", selected === date && "selected"].filter(Boolean).join(" ");
          return (
            <button key={date} className={classes} aria-label={`${has ? "Events" : "No events"} on ${date}`} aria-pressed={selected === date} onClick={() => onSelect(selected === date ? "" : date)}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default memo(Calendar);
