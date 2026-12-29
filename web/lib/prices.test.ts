import { describe, expect, test } from "vitest";
import type { PricePoint } from "@/lib/domain";
import { findSlotIndex, priceLevel, slotEnd, withVat } from "./prices";

const points: PricePoint[] = [
  { zone: "DK1", start: new Date("2026-12-29T13:00:00Z"), spotDkkPerKwh: 1 },
  { zone: "DK1", start: new Date("2026-12-29T13:15:00Z"), spotDkkPerKwh: 2 },
];

describe("findSlotIndex", () => {
  test("finds the slot containing now", () => {
    expect(findSlotIndex(points, new Date("2026-12-29T13:00:00Z"))).toBe(0);
    expect(findSlotIndex(points, new Date("2026-12-29T13:14:59Z"))).toBe(0);
    expect(findSlotIndex(points, new Date("2026-12-29T13:15:00Z"))).toBe(1);
  });

  test("returns -1 outside the data", () => {
    expect(findSlotIndex(points, new Date("2026-12-29T12:59:59Z"))).toBe(-1);
    expect(findSlotIndex(points, new Date("2026-12-29T13:30:00Z"))).toBe(-1);
    expect(findSlotIndex([], new Date())).toBe(-1);
  });
});

test("slotEnd is 15 minutes after the start", () => {
  expect(slotEnd(points[0]).toISOString()).toBe("2026-12-29T13:15:00.000Z");
});

describe("priceLevel", () => {
  const day = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  test("splits the day into thirds", () => {
    expect([1, 3].map((p) => priceLevel(p, day))).toEqual(["cheap", "cheap"]);
    expect([4, 6].map((p) => priceLevel(p, day))).toEqual(["normal", "normal"]);
    expect([7, 9].map((p) => priceLevel(p, day))).toEqual([
      "expensive",
      "expensive",
    ]);
  });

  test("a flat day is all normal", () => {
    expect(priceLevel(5, [5, 5, 5, 5])).toBe("normal");
  });

  test("negative prices are cheap", () => {
    expect(priceLevel(-0.2, [-0.2, 0.5, 1, 1.5, 2, 2.5])).toBe("cheap");
  });
});

test("withVat adds the VAT rate", () => {
  expect(withVat(1, 0.25)).toBe(1.25);
  expect(withVat(-0.4, 0.25)).toBe(-0.5);
});
