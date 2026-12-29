import { LOCALE, TIME_ZONE } from "./locale";

/** A calendar day in Copenhagen, written as "YYYY-MM-DD". */
export type DateKey = string;

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
});

// Splits an instant into its Copenhagen wall-clock parts (year, hour, ...).
const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function copenhagenParts(instant: Date) {
  const parts: Record<string, string> = {};
  for (const { type, value } of partsFormat.formatToParts(instant)) {
    parts[type] = value;
  }
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

/** Copenhagen time of day, e.g. "14.15". */
export function formatTime(instant: Date): string {
  return timeFormat.format(instant);
}

/** Copenhagen date, e.g. "Sun, 29 Mar". */
export function formatDate(instant: Date): string {
  return dateFormat.format(instant);
}

/** Which Copenhagen calendar day an instant falls on, e.g. "2026-12-26". */
export function toDateKey(instant: Date): DateKey {
  const { year, month, day } = copenhagenParts(instant);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** How many minutes Copenhagen is ahead of UTC at this instant (60 or 120). */
function offsetMinutes(instant: Date): number {
  const p = copenhagenParts(instant);
  const wallClockAsUtc = Date.UTC(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
  );
  const wholeSeconds = Math.floor(instant.getTime() / 1000) * 1000;
  return (wallClockAsUtc - wholeSeconds) / 60_000;
}

/** The UTC instant when a Copenhagen day starts (local midnight). */
function startOfDay(key: DateKey): Date {
  const [year, month, day] = key.split("-").map(Number);
  const midnightAsUtc = Date.UTC(year, month - 1, day);
  // First guess with the offset at UTC midnight, then correct it once
  // in case the guess landed on the other side of a clock change.
  const guess = midnightAsUtc - offsetMinutes(new Date(midnightAsUtc)) * 60_000;
  return new Date(midnightAsUtc - offsetMinutes(new Date(guess)) * 60_000);
}

/** Move a calendar day forward or back, e.g. addDays("2026-12-31", 1) -> "2027-01-01". */
export function addDays(key: DateKey, days: number): DateKey {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

/**
 * Start (inclusive) and end (exclusive) of a Copenhagen day, as UTC instants.
 * Usually 24 hours long, but 23 hours on the last Sunday of March and
 * 25 hours on the last Sunday of October (daylight saving time).
 */
export function dayBounds(key: DateKey): { start: Date; end: Date } {
  return { start: startOfDay(key), end: startOfDay(addDays(key, 1)) };
}

/**
 * Copenhagen wall-clock minutes since midnight, e.g. 14.15 -> 855.
 * On the autumn clock change day, 02.00–03.00 happens twice.
 */
export function minutesSinceMidnight(instant: Date): number {
  const { hour, minute } = copenhagenParts(instant);
  return hour * 60 + minute;
}

/**
 * Reads a "YYYY-MM-DD" date from the URL. Anything else, including dates
 * that don't exist like "2026-02-30", gives `fallback`.
 */
export function parseDateKey(
  value: string | string[] | undefined,
  fallback: DateKey,
): DateKey {
  const text = Array.isArray(value) ? value[0] : value;
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return fallback;
  // A real date survives the round trip; "2026-02-30" turns into "2026-03-02".
  return addDays(text, 0) === text ? text : fallback;
}

/** A stored "HH:MM" clock time in the Danish style, e.g. "22:00" -> "22.00". */
export function formatClock(time: string): string {
  return time.replace(":", ".");
}

/** Minutes as hours and minutes, e.g. 210 -> "3 h 30 min", 45 -> "45 min". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
