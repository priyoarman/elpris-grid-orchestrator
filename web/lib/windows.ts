import { SLOT_MS } from "@/lib/prices";

export type PricedSlot = { start: Date; price: number };

export type PriceWindow = {
  /** Position of the first slot in the list that was searched. */
  index: number;
  start: Date;
  end: Date;
  average: number;
};

/**
 * The cheapest and the most expensive run of `length` slots in a row,
 * by average price. Ties go to the earliest. Slots must be in time order;
 * a gap in the data (a missing slot) breaks a run.
 * Returns null if there aren't enough slots in a row.
 */
export function findWindows(
  slots: PricedSlot[],
  length: number,
): { cheapest: PriceWindow; priciest: PriceWindow } | null {
  let cheapest: PriceWindow | null = null;
  let priciest: PriceWindow | null = null;

  let sum = 0;
  let runStart = 0; // where the current gap-free run began

  for (let i = 0; i < slots.length; i++) {
    const isGap =
      i > 0 &&
      slots[i].start.getTime() - slots[i - 1].start.getTime() !== SLOT_MS;
    if (isGap) {
      sum = 0;
      runStart = i;
    }

    // Sliding window: add the new slot, drop the one that fell out.
    sum += slots[i].price;
    if (i - runStart >= length) sum -= slots[i - length].price;
    if (i - runStart + 1 < length) continue;

    const first = i - length + 1;
    const window: PriceWindow = {
      index: first,
      start: slots[first].start,
      end: new Date(slots[i].start.getTime() + SLOT_MS),
      average: sum / length,
    };
    if (!cheapest || window.average < cheapest.average) cheapest = window;
    if (!priciest || window.average > priciest.average) priciest = window;
  }

  return cheapest && priciest ? { cheapest, priciest } : null;
}
