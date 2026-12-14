/* "Add to Google Calendar" link and a downloadable .ics file. */
function range(booking) {
  const start = new Date(`${booking.date}T${booking.time || "10:00"}:00+05:30`);
  const end = new Date(start.getTime() + 2 * 3600000);
  const f = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  return [f(start), f(end)];
}

export function googleCalendarUrl(booking) {
  const [s, e] = range(booking);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: booking.title,
    dates: `${s}/${e}`,
    details: `Memento booking ${booking.id}`,
    location: `${booking.venue}, ${booking.city}`,
  });
  return "https://calendar.google.com/calendar/render?" + q;
}

export function icsText(booking) {
  const [s, e] = range(booking);
  const esc = (t) => String(t).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Memento//EN", "BEGIN:VEVENT",
    `UID:${booking.id}@memento`, `DTSTAMP:${s}`, `DTSTART:${s}`, `DTEND:${e}`,
    `SUMMARY:${esc(booking.title)}`, `LOCATION:${esc(booking.venue + ", " + booking.city)}`,
    "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:Reminder", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(booking) {
  const url = URL.createObjectURL(new Blob([icsText(booking)], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `${booking.id}.ics` });
  a.click();
  URL.revokeObjectURL(url);
}
