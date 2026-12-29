import { formatDate, formatTime } from "@/lib/time";

/** "Ran …" / "Running now until …" / "Runs …", depending on the clock. */
export function runStatus(start: Date, end: Date, now: Date): string {
  if (end <= now)
    return `Ran ${formatDate(start)} · ${formatTime(start)}–${formatTime(end)}`;
  if (start <= now) return `Running now until ${formatTime(end)}`;
  return `Runs ${formatDate(start)} · ${formatTime(start)}–${formatTime(end)}`;
}
