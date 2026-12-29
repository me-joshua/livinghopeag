// All church times are expressed in Oman time (Gulf Standard Time, UTC+4, no DST).
const OMAN_OFFSET_H = 4;
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

// Returns a Date (absolute instant) for a wall-clock time in Oman.
export const omanInstant = (y, m, d, h, min = 0) => new Date(Date.UTC(y, m, d, h - OMAN_OFFSET_H, min));

// "Now" as Oman wall-clock parts.
const omanParts = (now = new Date()) => {
  const shifted = new Date(now.getTime() + OMAN_OFFSET_H * HOUR);
  return {
    y: shifted.getUTCFullYear(),
    m: shifted.getUTCMonth(),
    d: shifted.getUTCDate(),
    dow: shifted.getUTCDay(),
  };
};

/** Next start of a weekly gathering. If it is currently running (within durationH), returns the current one. */
export const nextWeekly = (dayOfWeek, hour, minute = 0, durationH = 2, now = new Date()) => {
  const p = omanParts(now);
  for (let i = -1; i < 8; i += 1) {
    const start = omanInstant(p.y, p.m, p.d + ((dayOfWeek - p.dow + 7) % 7) + (i < 0 ? -7 : i * 7), hour, minute);
    if (start.getTime() + durationH * HOUR > now.getTime()) return start;
  }
  return null;
};

const lastFridayOf = (y, m) => {
  const last = new Date(Date.UTC(y, m + 1, 0));
  const back = (last.getUTCDay() - 5 + 7) % 7;
  return last.getUTCDate() - back;
};

/** Next "last Friday of the month" gathering (default 10 PM → 6 AM). */
export const nextLastFriday = (hour = 22, durationH = 8, now = new Date()) => {
  const p = omanParts(now);
  for (let k = 0; k < 3; k += 1) {
    const y = p.y + Math.floor((p.m + k) / 12);
    const m = (p.m + k) % 12;
    const start = omanInstant(y, m, lastFridayOf(y, m), hour);
    if (start.getTime() + durationH * HOUR > now.getTime()) return start;
  }
  return null;
};

export const GATHERINGS = [
  {
    id: 'friday',
    name: 'Friday Worship Service',
    short: 'Friday Service',
    when: 'Every Friday · 10:00 AM',
    next: (now) => nextWeekly(5, 10, 0, 2.5, now),
    durationH: 2.5,
    blurb: 'Our main gathering. Worship, the Word and prayer, with a warm welcome for first-timers.',
  },
  {
    id: 'kids',
    name: 'Sunday School',
    short: 'Sunday School',
    when: 'Every Friday · 9:00 AM',
    next: (now) => nextWeekly(5, 9, 0, 1, now),
    durationH: 1,
    blurb: 'For children aged 3 to 12. Bible stories, music, games and activities about God’s love, right before the main service.',
  },
  {
    id: 'allnight',
    name: 'All-Night Prayer',
    short: 'All Night',
    when: 'Last Friday monthly · 10 PM to 6 AM',
    next: (now) => nextLastFriday(22, 8, now),
    durationH: 8,
    blurb: 'Extended worship, prayer and testimonies through the night as we seek God’s presence together.',
  },
];

export const isLiveNow = (start, durationH, now = new Date()) =>
  !!start && now >= start && now.getTime() < start.getTime() + durationH * HOUR;

export const splitCountdown = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
};

// Building a formatter is slow, and the countdown needs one every second: make each kind once.
const formatters = new Map();
const format = (date, opts) => {
  const key = JSON.stringify(opts);
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat('en-US', opts));
  return formatters.get(key).format(date);
};

export const formatOman = (date, opts) => format(date, { timeZone: 'Asia/Muscat', ...opts });

export const relativeDay = (date, now = new Date()) => {
  const a = omanParts(now);
  const b = omanParts(date);
  const diff = Math.round((Date.UTC(b.y, b.m, b.d) - Date.UTC(a.y, a.m, a.d)) / DAY);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 1 && diff < 7) return formatOman(date, { weekday: 'long' });
  return formatOman(date, { month: 'short', day: 'numeric' });
};

/** "Today, Dec 11" · "Friday, Dec 11" · "Fri, Dec 25" (never repeats the date). */
export const dayAndDate = (date, now = new Date()) => {
  const rel = relativeDay(date, now);
  const d = formatOman(date, { month: 'short', day: 'numeric' });
  return rel === d ? `${formatOman(date, { weekday: 'short' })}, ${d}` : `${rel}, ${d}`;
};

/* ------------------------------ Calendar days ------------------------------ */
// The API stores event / announcement / study dates as plain calendar days ("2026-12-11").
// Treat them as days, not instants: parsing them with `new Date()` shifts them by the
// viewer's time zone (a visitor in the US would see the day before, and today's event
// would already count as "past"). "Today" is always Oman's today, where the church meets.

/** Calendar day (ms at UTC midnight) for "YYYY-MM-DD" or an ISO timestamp's date part. */
export const dayOf = (value) => {
  const [y, m, d] = String(value || '').split('T')[0].split('-').map(Number);
  return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
};

const omanDayNow = (now = new Date()) => {
  const p = omanParts(now);
  return Date.UTC(p.y, p.m, p.d);
};

/** Today's date in Oman as "YYYY-MM-DD" (used to pre-fill date fields). */
export const todayOman = (now = new Date()) => new Date(omanDayNow(now)).toISOString().slice(0, 10);

/** Whole days from today (Oman) until the given day. Negative = in the past. */
export const daysUntil = (value, now = new Date()) => Math.round((dayOf(value) - omanDayNow(now)) / DAY);

/** True for today and any future day. */
export const isUpcomingDay = (value, now = new Date()) => daysUntil(value, now) >= 0;

/** Formats a calendar day without time-zone drift. */
export const formatDay = (value, opts = { year: 'numeric', month: 'long', day: 'numeric' }) =>
  format(new Date(dayOf(value)), { timeZone: 'UTC', ...opts });

export const longDate = (value) => formatDay(value);

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export const timeAgo = (value) => {
  if (!value) return '';
  if (DATE_ONLY.test(String(value))) {
    const days = -daysUntil(value);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    const units = [['year', 365], ['month', 30], ['week', 7]];
    for (const [unit, size] of units) {
      const n = Math.floor(days / size);
      if (n >= 1) return `${n} ${unit}${n === 1 ? '' : 's'} ago`;
    }
  }
  const diff = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, secs] of units) {
    const n = Math.floor(diff / secs);
    if (n >= 1) return `${n} ${unit}${n === 1 ? '' : 's'} ago`;
  }
  return 'Just now';
};

/** Posted within the last 3 days (never for future-dated items). */
export const isNewAnnouncement = (value) => {
  const age = -daysUntil(value);
  return age >= 0 && age <= 3;
};

/** Parse free-text event time like "7:30 PM" / "19:00" → {h, m} or null. */
export const parseClock = (text) => {
  if (!text) return null;
  const m = String(text).match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = m[2] ? parseInt(m[2], 10) : 0;
  const mer = m[3]?.toLowerCase();
  if (mer === 'pm' && h !== 12) h += 12;
  if (mer === 'am' && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return { h, m: min };
};

/** Build and download an .ics file so visitors can save an event to their calendar. */
export const downloadIcs = ({ title, description, date, time, id }) => {
  const day = String(date).split('T')[0];
  const [y, mo, d] = day.split('-').map(Number);
  const clock = parseClock(time);
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = (dt) =>
    `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00Z`;
  let dtLines;
  if (clock && y) {
    const start = omanInstant(y, mo - 1, d, clock.h, clock.m);
    const end = new Date(start.getTime() + 2 * HOUR);
    dtLines = [`DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`];
  } else {
    const next = new Date(Date.UTC(y, mo - 1, d + 1));
    dtLines = [`DTSTART;VALUE=DATE:${y}${pad(mo)}${pad(d)}`, `DTEND;VALUE=DATE:${next.getUTCFullYear()}${pad(next.getUTCMonth() + 1)}${pad(next.getUTCDate())}`];
  }
  const esc = (s = '') => String(s).replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Living Hope AG//Events//EN', 'BEGIN:VEVENT',
    `UID:lhag-event-${id || day}@livinghopeag`, `DTSTAMP:${stamp(new Date())}`, ...dtLines,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(description)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(title || 'event').replace(/[^\w]+/g, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};
