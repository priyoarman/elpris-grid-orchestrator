import type { PricePoint } from "@/lib/domain";

export const SLOT_MS = 15 * 60 * 1000;

export type PriceLevel = "cheap" | "normal" | "expensive";

/** The slot that contains `now`, or -1 if there is none. */
export function findSlotIndex(points: PricePoint[], now: Date): number {
  const t = now.getTime();
  return points.findIndex(
    (p) => p.start.getTime() <= t && t < p.start.getTime() + SLOT_MS,
  );
}

/** When a slot ends (and the next one starts). */
export function slotEnd(point: PricePoint): Date {
  return new Date(point.start.getTime() + SLOT_MS);
}

/**
 * Compares a price with the rest of the day:
 * the cheapest third is "cheap", the dearest third is "expensive".
 * Ties go to "normal", so a completely flat day is all normal.
 */
export function priceLevel(price: number, dayPrices: number[]): PriceLevel {
  if (dayPrices.length === 0) return "normal";
  const sorted = [...dayPrices].sort((a, b) => a - b);
  const third = Math.floor(sorted.length / 3);
  if (price < sorted[third]) return "cheap";
  if (price > sorted[sorted.length - 1 - third]) return "expensive";
  return "normal";
}

/** Adds VAT, e.g. withVat(1, 0.25) -> 1.25. */
export function withVat(price: number, vatRate: number): number {
  return price * (1 + vatRate);
}
