/* =====================================================
   MEMENTO WEBSITE CALENDAR & IN-WEBSITE REMINDERS
   Local storage persistence associated with logged-in user
===================================================== */

export const REMINDER_OPTIONS = [
  { value: 10, label: "10 minutes before" },
  { value: 30, label: "30 minutes before" },
  { value: 1440, label: "1 day before" },
  { value: 0, label: "No reminder" },
];

export function getCalendarStorageKey(userEmail) {
  const safe = (userEmail || "guest").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  return `memento_calendar_${safe}`;
}

export function getSavedCalendarEvents(userEmail) {
  try {
    const raw = localStorage.getItem(getCalendarStorageKey(userEmail));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isEventInCalendar(userEmail, id, title) {
  const list = getSavedCalendarEvents(userEmail);
  return list.find((e) => (id && e.id === id) || (title && e.title === title)) || null;
}

export function saveCalendarEvent(userEmail, eventData) {
  const list = getSavedCalendarEvents(userEmail);
  const eventId = eventData.id || eventData.title;

  const existingIdx = list.findIndex(
    (e) => (eventId && e.id === eventId) || (eventData.title && e.title === eventData.title)
  );

  const prev = existingIdx >= 0 ? list[existingIdx] : null;

  // If start time or reminder changed, reset notified flag so the reminder can trigger at the new time
  const timeChanged = prev && new Date(prev.start).getTime() !== new Date(eventData.start).getTime();
  const reminderChanged = prev && prev.reminderMinutes !== eventData.reminderMinutes;
  const resetNotified = timeChanged || reminderChanged;

  const entry = {
    ...prev,
    ...eventData,
    id: eventId,
    start: new Date(eventData.start).toISOString(),
    userEmail: userEmail || "guest",
    notified: resetNotified ? false : (prev?.notified || false),
    updatedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    list[existingIdx] = entry;
  } else {
    list.unshift(entry);
  }

  try {
    localStorage.setItem(getCalendarStorageKey(userEmail), JSON.stringify(list));
  } catch (err) {
    console.error("Failed to save calendar event", err);
  }

  return { entry, isUpdate: existingIdx >= 0, timeChanged };
}

export function removeCalendarEvent(userEmail, eventId) {
  const list = getSavedCalendarEvents(userEmail);
  const filtered = list.filter((e) => e.id !== eventId);
  try {
    localStorage.setItem(getCalendarStorageKey(userEmail), JSON.stringify(filtered));
  } catch (err) {
    console.error("Failed to remove calendar event", err);
  }
  return filtered;
}

/**
 * Check for due reminders for the active user and invoke onNotify(event, remainingMinutes)
 */
export function checkDueReminders(userEmail, onNotify) {
  const list = getSavedCalendarEvents(userEmail);
  const now = Date.now();
  let changed = false;

  const updated = list.map((item) => {
    if (!item.start || !item.reminderMinutes || item.reminderMinutes <= 0 || item.notified) {
      return item;
    }

    const startTime = new Date(item.start).getTime();
    if (Number.isNaN(startTime)) return item;

    // Reminder threshold window: from (start - reminderMinutes) up to 30 minutes after start
    const remindTime = startTime - item.reminderMinutes * 60 * 1000;

    if (now >= remindTime && now <= startTime + 30 * 60 * 1000) {
      changed = true;
      const remainingMs = startTime - now;
      const remainingMin = Math.max(0, Math.round(remainingMs / 60000));
      if (typeof onNotify === "function") {
        onNotify(item, remainingMin);
      }
      return { ...item, notified: true, notifiedAt: new Date().toISOString() };
    }

    return item;
  });

  if (changed) {
    try {
      localStorage.setItem(getCalendarStorageKey(userEmail), JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  return updated;
}
