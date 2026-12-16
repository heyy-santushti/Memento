import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal } from "../ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatDateTime, formatDate } from "../../utils/format";
import {
  REMINDER_OPTIONS,
  isEventInCalendar,
  saveCalendarEvent,
} from "../../utils/calendar";

export default function AddToCalendarModal({ open, onClose, event }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [reminder, setReminder] = useState(30);

  const start = event?.start || event?.when;
  const isPast = useMemo(() => {
    if (!start) return false;
    return new Date(start).getTime() < Date.now();
  }, [start]);

  const existing = useMemo(() => {
    if (!event || !start) return null;
    return isEventInCalendar(user?.email, event.id, event.title);
  }, [user?.email, event, start]);

  const dateChanged = useMemo(() => {
    if (!existing || !start) return false;
    return new Date(existing.start).getTime() !== new Date(start).getTime();
  }, [existing, start]);

  useEffect(() => {
    if (existing?.reminderMinutes !== undefined) {
      setReminder(existing.reminderMinutes);
    } else {
      setReminder(isPast ? 0 : 30);
    }
  }, [existing, isPast, open]);

  if (!event || !start) return null;

  const reminderLabel = REMINDER_OPTIONS.find((r) => r.value === Number(reminder))?.label || "30 minutes before";

  const handleSaveToCalendar = () => {
    const { isUpdate, timeChanged } = saveCalendarEvent(user?.email, {
      id: event.id || event.title,
      title: event.title,
      start,
      end: event.end,
      duration: event.duration,
      location: event.location || event.venue,
      venue: event.venue || event.location,
      city: event.city,
      image: event.image,
      itemId: event.itemId || event.id,
      description: event.description,
      reminderMinutes: isPast ? 0 : reminder,
      reminderLabel: isPast ? "None (Event ended)" : reminderLabel,
    });

    toast.success(
      isPast
        ? `Saved to your calendar for ${formatDate(start)}! 📅`
        : timeChanged
        ? `Calendar entry updated to ${formatDateTime(start)} (${reminderLabel})! 📅`
        : isUpdate
        ? `Calendar entry updated for ${formatDate(start)} (${reminderLabel})! 📅`
        : `Added to your calendar for ${formatDate(start)} with a ${reminderLabel} reminder! 📅`
    );

    onClose();
  };

  const handleSaveAndView = () => {
    handleSaveToCalendar();
    navigate("/calendar");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="📅 Add to Calendar"
      size="md"
      footer={
        <div style={{ display: "flex", gap: "10px", width: "100%", justifyContent: "flex-end", flexWrap: "wrap" }}>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSaveToCalendar}>
            {existing ? "✓ Update in Calendar" : "📅 Save to Calendar"}
          </button>
          <button className="btn btn-outline-primary" onClick={handleSaveAndView}>
            Save & View Calendar →
          </button>
        </div>
      }
    >
      <div className="calendar-modal-content" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div style={{ background: "var(--bg-alt)", padding: "14px 18px", borderRadius: "14px", border: "1px solid var(--line)" }}>
          <h3 style={{ margin: "0 0 6px", fontSize: "1.08rem" }}>{event.title}</h3>
          <p style={{ margin: "0 0 4px", fontSize: "0.9rem", fontWeight: 600, color: "var(--accent)" }}>
            🗓️ {formatDateTime(start)}
          </p>
          {(event.location || event.venue) && (
            <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>
              📍 {event.location || event.venue}
            </p>
          )}
        </div>

        {dateChanged ? (
          <div style={{ background: "color-mix(in srgb, var(--accent) 12%, var(--surface))", padding: "10px 14px", borderRadius: "10px", border: "1px solid var(--accent)", fontSize: "0.85rem" }}>
            🔄 <strong>Event Time Updated</strong>: Scheduled time changed from <em>{formatDateTime(existing.start)}</em> to <em>{formatDateTime(start)}</em>. Saving will update your calendar entry.
          </div>
        ) : existing ? (
          <div style={{ background: "color-mix(in srgb, var(--ok) 12%, var(--surface))", padding: "10px 14px", borderRadius: "10px", border: "1px solid var(--ok)", fontSize: "0.85rem" }}>
            ✓ <strong>Already in your calendar</strong>: Scheduled with <em>{existing.reminderLabel || "30m reminder"}</em>. Saving will update your entry.
          </div>
        ) : null}

        {isPast ? (
          <div style={{ background: "var(--bg-alt)", padding: "10px 14px", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.86rem", color: "var(--muted)" }}>
            ⚠️ <strong>Past Event</strong>: This event has already taken place ({formatDateTime(start)}). Reminders are disabled for past events, but you can still keep it in your calendar records.
          </div>
        ) : (
          <div style={{ marginTop: "4px" }}>
            <label style={{ display: "block", fontWeight: 700, fontSize: "0.88rem", marginBottom: "8px" }}>
              🔔 Event Reminder:
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {REMINDER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`pill ${reminder === opt.value ? "active" : ""}`}
                  style={{
                    cursor: "pointer",
                    padding: "6px 14px",
                    borderRadius: "999px",
                    border: "1.5px solid var(--line)",
                    background: reminder === opt.value ? "var(--accent)" : "var(--surface)",
                    color: reminder === opt.value ? "#fff" : "var(--ink)",
                    fontWeight: reminder === opt.value ? 700 : 500,
                    fontSize: "0.84rem",
                    transition: "all 0.2s",
                  }}
                  onClick={() => setReminder(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div style={{ marginTop: "16px", padding: "12px 14px", background: "var(--surface-2)", borderRadius: "10px", border: "1px dashed var(--line)" }}>
              <p style={{ margin: "0 0 6px", fontSize: "0.85rem", fontWeight: 600 }}>
                💡 In-website Reminders
              </p>
              <small className="muted" style={{ display: "block", fontSize: "0.8rem", lineHeight: 1.45 }}>
                When this event is due, Memento will display an in-website notification while you are browsing the site. Note: Background notifications when the website/browser is completely closed require a backend push server and are not supported in this environment.
              </small>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
