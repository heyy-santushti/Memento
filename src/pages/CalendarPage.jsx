import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import { EmptyState } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useDocumentTitle } from "../hooks";
import { formatDate, formatDateTime, formatTime } from "../utils/format";
import { getSavedCalendarEvents, removeCalendarEvent } from "../utils/calendar";

export default function CalendarPage() {
  useDocumentTitle("Calendar");
  const { user } = useAuth();
  const toast = useToast();

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [viewMode, setViewMode] = useState("month"); // 'month' or 'list'
  const [refreshKey, setRefreshKey] = useState(0);

  // Load user's saved events
  const events = useMemo(() => {
    return getSavedCalendarEvents(user?.email);
  }, [user?.email, refreshKey]);

  // Calendar month calculation
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString("default", { month: "long", year: "numeric" });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => {
    const today = new Date();
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDay(today.getDate());
  };

  // Days in month
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 is Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Map events to date strings (YYYY-MM-DD)
  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      const d = new Date(ev.start);
      if (!Number.isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if (!map[key]) map[key] = [];
        map[key].push(ev);
      }
    });
    return map;
  }, [events]);

  const selectedDateKey = useMemo(() => {
    if (!selectedDay) return null;
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;
  }, [year, month, selectedDay]);

  const displayedEvents = useMemo(() => {
    if (viewMode === "list" || !selectedDateKey) {
      // Sort chronologically
      return [...events].sort((a, b) => new Date(a.start) - new Date(b.start));
    }
    return eventsByDate[selectedDateKey] || [];
  }, [viewMode, selectedDateKey, events, eventsByDate]);

  const handleRemove = (eventId, title) => {
    removeCalendarEvent(user?.email, eventId);
    setRefreshKey((k) => k + 1);
    toast.info(`Removed "${title}" from your calendar`);
  };

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const todayDate = today.getDate();

  return (
    <div className="page calendar-page" style={{ maxWidth: "1000px", margin: "0 auto", padding: "0 var(--gutter) 60px" }}>
      <Breadcrumbs trail={[{ label: "Calendar" }]} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px", marginBottom: "24px" }}>
        <div>
          <h1 style={{ margin: "0 0 6px" }}>📅 My Calendar</h1>
          <p className="muted" style={{ margin: 0, fontSize: "0.95rem" }}>
            {user ? (
              <span>Saved plans for <strong>{user.name}</strong> ({events.length} event{events.length === 1 ? "" : "s"})</span>
            ) : (
              <span>Guest session ({events.length} event{events.length === 1 ? "" : "s"}). <Link to="/login" style={{ color: "var(--accent)", textDecoration: "underline" }}>Log in</Link> to sync your calendar.</span>
            )}
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === "month" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setViewMode("month")}
          >
            📆 Month view
          </button>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === "list" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setViewMode("list")}
          >
            📋 Schedule list ({events.length})
          </button>
        </div>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon="📅"
          title="Your calendar is empty"
          text="When you click 'Add to Calendar' on events, concerts, workshops, or table reservations, they will be organized right here on their scheduled dates."
          action={<Link to="/explore" className="btn btn-primary">Find something to do</Link>}
        />
      ) : (
        <>
          {viewMode === "month" && (
            <div className="panel" style={{ padding: "20px", marginBottom: "28px" }}>
              {/* Month Navigation */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "10px" }}>
                <h2 style={{ margin: 0, fontSize: "1.4rem" }}>{monthName}</h2>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={prevMonth} aria-label="Previous month">
                    ← Prev
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={goToday}>
                    Today
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={nextMonth} aria-label="Next month">
                    Next →
                  </button>
                </div>
              </div>

              {/* Day of week headers */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "6px", textAlign: "center", fontWeight: 700, fontSize: "0.85rem", color: "var(--muted)", marginBottom: "8px" }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} style={{ padding: "6px 0" }}>{day}</div>
                ))}
              </div>

              {/* Month calendar grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "6px" }}>
                {/* Empty cells before first day */}
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} style={{ minHeight: "64px", background: "transparent" }} />
                ))}

                {/* Day cells */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dayKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                  const dayEvents = eventsByDate[dayKey] || [];
                  const isToday = isCurrentMonth && dayNum === todayDate;
                  const isSelected = selectedDay === dayNum;

                  return (
                    <div
                      key={dayNum}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedDay(isSelected ? null : dayNum)}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedDay(isSelected ? null : dayNum)}
                      style={{
                        minHeight: "72px",
                        padding: "8px",
                        borderRadius: "12px",
                        border: isSelected
                          ? "2px solid var(--accent)"
                          : isToday
                          ? "2px solid var(--gold)"
                          : "1px solid var(--line)",
                        background: isSelected
                          ? "color-mix(in srgb, var(--accent) 8%, var(--surface))"
                          : isToday
                          ? "color-mix(in srgb, var(--gold) 10%, var(--surface))"
                          : "var(--surface)",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                        transition: "all 0.15s",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span
                          style={{
                            fontSize: "0.88rem",
                            fontWeight: isToday || isSelected ? 800 : 600,
                            color: isSelected ? "var(--accent)" : "inherit",
                          }}
                        >
                          {dayNum}
                        </span>
                        {isToday && (
                          <span style={{ fontSize: "0.68rem", background: "var(--gold)", color: "#14202b", padding: "1px 6px", borderRadius: "999px", fontWeight: 700 }}>
                            Today
                          </span>
                        )}
                      </div>

                      {dayEvents.length > 0 && (
                        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "2px" }}>
                          {dayEvents.slice(0, 2).map((ev) => (
                            <div
                              key={ev.id}
                              style={{
                                fontSize: "0.72rem",
                                background: "var(--accent)",
                                color: "#fff",
                                padding: "2px 6px",
                                borderRadius: "6px",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                fontWeight: 600,
                              }}
                              title={ev.title}
                            >
                              {ev.title}
                            </div>
                          ))}
                          {dayEvents.length > 2 && (
                            <span style={{ fontSize: "0.68rem", color: "var(--muted)", fontWeight: 700 }}>
                              +{dayEvents.length - 2} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Agenda / Events List */}
          <div style={{ marginTop: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
              <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
                {selectedDateKey
                  ? `Events for ${formatDate(new Date(year, month, selectedDay), { weekday: "long", month: "short", day: "numeric", year: "numeric" })}`
                  : "All Scheduled Events"}
              </h2>
              {selectedDateKey && (
                <button type="button" className="text-btn" onClick={() => setSelectedDay(null)}>
                  Show all events ({events.length}) →
                </button>
              )}
            </div>

            {displayedEvents.length === 0 ? (
              <div className="panel" style={{ textAlign: "center", padding: "32px 20px" }}>
                <p className="muted" style={{ margin: 0 }}>No events scheduled for this day.</p>
              </div>
            ) : (
              <ul className="agenda" style={{ padding: 0 }}>
                {displayedEvents.map((ev) => {
                  const s = new Date(ev.start);
                  const isPast = s.getTime() < Date.now();
                  return (
                    <li key={ev.id} style={{ display: "flex", flexDirection: "column" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "16px",
                          background: "var(--surface)",
                          border: "1px solid var(--line)",
                          borderRadius: "var(--radius)",
                          padding: "16px 20px",
                          flexWrap: "wrap",
                        }}
                      >
                        <time dateTime={ev.start} className="agenda-date">
                          <strong>{s.getDate()}</strong>
                          <span>{formatDate(s, { month: "short" })}</span>
                        </time>

                        <div style={{ flex: 1, minWidth: "220px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                            <span className={`chip ${isPast ? "chip-soft" : ""}`} style={{ fontSize: "0.74rem" }}>
                              {isPast ? "Past event" : `🕒 ${formatTime(s)}`}
                            </span>
                            {ev.reminderMinutes > 0 && (
                              <span className="chip chip-soft" style={{ fontSize: "0.74rem" }}>
                                🔔 {ev.reminderLabel || `${ev.reminderMinutes}m before`}
                              </span>
                            )}
                            {ev.notified && (
                              <span style={{ fontSize: "0.72rem", color: "var(--ok)", fontWeight: 700 }}>
                                ✓ Notified
                              </span>
                            )}
                          </div>

                          <h3 style={{ margin: "0 0 4px", fontSize: "1.08rem" }}>
                            {ev.itemId ? (
                              <Link to={`/item/${ev.itemId}`} style={{ color: "inherit" }}>
                                {ev.title}
                              </Link>
                            ) : (
                              ev.title
                            )}
                          </h3>

                          {(ev.location || ev.venue) && (
                            <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--muted)" }}>
                              📍 {ev.location || ev.venue}
                            </p>
                          )}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
                          {ev.itemId && (
                            <Link to={`/item/${ev.itemId}`} className="btn btn-sm btn-ghost">
                              View details
                            </Link>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-ghost"
                            onClick={() => handleRemove(ev.id, ev.title)}
                            aria-label={`Remove ${ev.title} from calendar`}
                          >
                            ✕ Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Explanation regarding in-website notifications and browser backend limits */}
          <div
            style={{
              marginTop: "40px",
              padding: "16px 20px",
              background: "var(--surface-2)",
              borderRadius: "14px",
              border: "1px dashed var(--line)",
            }}
          >
            <p style={{ margin: "0 0 6px", fontSize: "0.9rem", fontWeight: 700 }}>
              💡 About Memento Calendar & Reminders
            </p>
            <p className="muted" style={{ margin: 0, fontSize: "0.84rem", lineHeight: 1.5 }}>
              Your calendar events are stored directly on this website and linked to your profile on their exact dates and times.
              When an event's reminder is due, Memento shows an in-website notification while you are browsing.
              <em>Note: Background notifications that wake up devices when your browser and website are completely closed require a dedicated backend push notification service and are not available in this client environment.</em>
            </p>
          </div>
        </>
      )}
    </div>
  );
}
