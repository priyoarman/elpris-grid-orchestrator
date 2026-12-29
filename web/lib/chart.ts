import type { PricePoint } from "@/lib/domain";
import { formatKroner, formatKrPerKwh } from "@/lib/money";
import { SLOT_MS, slotEnd } from "@/lib/prices";
import { formatDate, formatTime, minutesSinceMidnight } from "@/lib/time";

/*
 * Turns prices into what the chart draws. Runs on the server, so all text is
 * formatted once there and the browser never re-formats it differently.
 * The x axis counts slots (0, 1, 2 ...): every slot is 15 minutes wide, so
 * the 23- and 25-hour clock-change days need no special handling.
 */

export type ChartSlot = {
  price: number; // DKK per kWh: spot or total, as the page chose
  priceLabel: string; // "1,25 kr./kWh"
  timeLabel: string; // "Tue, 29 Dec · 14.15–14.30"
};

export type ChartData = {
  slots: ChartSlot[];
  yMin: number;
  yMax: number;
  yTicks: { value: number; label: string }[];
  xTicks: { index: number; label: string }[];
  /** Where each day begins, for the day name and divider line. */
  days: { index: number; label: string }[];
  /** "Now" in slot units (e.g. 52.4), or null if now is not on the chart. */
  nowX: number | null;
};

export type ChartDay = {
  label: string;
  points: PricePoint[];
  /** The price to draw for a slot (spot or total, with or without VAT). */
  priceOf: (point: PricePoint) => number;
};

export function buildChartData(days: ChartDay[], now: Date): ChartData {
  const shown = days.filter((d) => d.points.length > 0);
  const points = shown.flatMap((d) => d.points);
  const tickHours = shown.length > 1 ? 6 : 3; // fewer labels for two days

  const priced = shown.flatMap((d) =>
    d.points.map((p) => ({ p, price: d.priceOf(p) })),
  );
  const slots = priced.map(({ p, price }) => {
    return {
      price,
      priceLabel: formatKrPerKwh(price),
      timeLabel: `${formatDate(p.start)} · ${formatTime(p.start)}–${formatTime(slotEnd(p))}`,
    };
  });

  const xTicks = points.flatMap((p, index) =>
    minutesSinceMidnight(p.start) % (tickHours * 60) === 0
      ? [{ index, label: formatTime(p.start).slice(0, 2) }]
      : [],
  );

  let index = 0;
  const dayStarts = shown.map((d) => {
    const start = { index, label: d.label };
    index += d.points.length;
    return start;
  });

  const prices = slots.map((s) => s.price);
  const ticks = niceTicks(Math.min(0, ...prices), Math.max(...prices, 0.01));

  const first = points[0]?.start.getTime();
  const nowX = first === undefined ? null : (now.getTime() - first) / SLOT_MS;

  return {
    slots,
    yMin: ticks[0],
    yMax: ticks[ticks.length - 1],
    yTicks: ticks.map((value) => ({ value, label: formatKroner(value) })),
    xTicks,
    days: dayStarts,
    nowX: nowX !== null && nowX >= 0 && nowX < slots.length ? nowX : null,
  };
}

/**
 * About `count` evenly spaced, round axis values covering lo..hi,
 * e.g. niceTicks(0, 1.83) -> [0, 0.5, 1, 1.5, 2].
 */
export function niceTicks(lo: number, hi: number, count = 4): number[] {
  const step = niceStep((hi - lo) / count);
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) {
    ticks.push(Math.round(v * 1e6) / 1e6); // remove float noise like 0.30000000000000004
  }
  return ticks;
}

/** The nearest "round" step: 1, 2, 2.5 or 5 times a power of ten. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const nice = [1, 2, 2.5, 5, 10].find((n) => fraction <= n) ?? 10;
  return nice * power;
}
