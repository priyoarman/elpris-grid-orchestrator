import { describe, expect, test } from "vitest";
import { findWindows, type PricedSlot } from "./windows";

const T0 = Date.parse("2026-12-29T22:00:00Z");
const MIN = 60 * 1000;

/** Slots 15 minutes apart with these prices. */
function slots(prices: number[], startMs = T0): PricedSlot[] {
  return prices.map((price, i) => ({
    start: new Date(startMs + i * 15 * MIN),
    price,
  }));
}

describe("findWindows", () => {
  test("finds the cheapest and dearest run by average", () => {
    const result = findWindows(slots([5, 1, 2, 9, 8, 3]), 2);
    expect(result?.cheapest).toMatchObject({ index: 1, average: 1.5 });
    expect(result?.priciest).toMatchObject({ index: 3, average: 8.5 });
  });

  test("the window ends when its last slot ends", () => {
    const result = findWindows(slots([1, 1, 5]), 2);
    expect(result?.cheapest.start.toISOString()).toBe(
      "2026-12-29T22:00:00.000Z",
    );
    expect(result?.cheapest.end.toISOString()).toBe("2026-12-29T22:30:00.000Z");
  });

  test("ties go to the earliest window", () => {
    expect(findWindows(slots([2, 2, 2, 2]), 2)?.cheapest.index).toBe(0);
  });

  test("a window can be the whole list", () => {
    expect(findWindows(slots([1, 2, 3]), 3)?.cheapest.average).toBe(2);
  });

  test("returns null when there are too few slots", () => {
    expect(findWindows(slots([1, 2]), 3)).toBeNull();
    expect(findWindows([], 1)).toBeNull();
  });

  test("a gap in the data breaks a run", () => {
    // Slots 0–1, then a missing slot, then 2–3.
    const gappy = [...slots([9, 0]), ...slots([0, 9], T0 + 45 * MIN)];
    const result = findWindows(gappy, 2);
    // [0, 0] would look cheapest, but those two are not next to each other.
    expect(result?.cheapest.average).toBe(4.5);
  });

  test("handles negative prices", () => {
    expect(findWindows(slots([1, -2, -1, 3]), 2)?.cheapest.average).toBe(-1.5);
  });
});
