import type { PricePoint } from "@/lib/domain";

export type DaySummary = {
  average: number;
  lowest: { price: number; start: Date };
  highest: { price: number; start: Date };
};

/** Average, lowest and highest price of a day (earliest wins a tie). */
export function summarizeDay(
  points: PricePoint[],
  priceOf: (point: PricePoint) => number,
): DaySummary | null {
  if (points.length === 0) return null;

  let sum = 0;
  let lowest = { price: Infinity, start: points[0].start };
  let highest = { price: -Infinity, start: points[0].start };
  for (const p of points) {
    const price = priceOf(p);
    sum += price;
    if (price < lowest.price) lowest = { price, start: p.start };
    if (price > highest.price) highest = { price, start: p.start };
  }
  return { average: sum / points.length, lowest, highest };
}
