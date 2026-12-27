import { describe, expect, test } from "vitest";
import { pricePointSchema, type PricePoint } from "@/lib/domain";
import { dayBounds, minutesSinceMidnight } from "@/lib/time";
import { mockSpotPrices } from "./spot-prices";

const SLOT_MS = 15 * 60 * 1000;

function averageBetween(
  points: PricePoint[],
  fromHour: number,
  toHour: number,
) {
  const inRange = points.filter((p) => {
    const hour = minutesSinceMidnight(p.start) / 60;
    return hour >= fromHour && hour < toHour;
  });
  return inRange.reduce((sum, p) => sum + p.spotDkkPerKwh, 0) / inRange.length;
}

describe("mockSpotPrices", () => {
  test("a normal day has 96 slots, 15 minutes apart, from local midnight", () => {
    const points = mockSpotPrices("DK1", "2026-12-26");
    expect(points).toHaveLength(96);
    expect(points[0].start).toEqual(dayBounds("2026-12-26").start);
    for (let i = 1; i < points.length; i++) {
      expect(points[i].start.getTime() - points[i - 1].start.getTime()).toBe(
        SLOT_MS,
      );
    }
  });

  test("daylight saving days have 92 and 100 slots", () => {
    expect(mockSpotPrices("DK1", "2026-03-29")).toHaveLength(92);
    expect(mockSpotPrices("DK1", "2026-10-25")).toHaveLength(100);
  });

  test("every point passes the PricePoint schema", () => {
    for (const p of mockSpotPrices("DK2", "2026-07-01")) {
      const result = pricePointSchema.safeParse({
        ...p,
        start: p.start.toISOString(),
      });
      expect(result.success).toBe(true);
    }
  });

  test("the same zone and day always give the same prices", () => {
    expect(mockSpotPrices("DK1", "2026-12-26")).toEqual(
      mockSpotPrices("DK1", "2026-12-26"),
    );
  });

  test("zones and days differ", () => {
    const dk1 = mockSpotPrices("DK1", "2026-12-26");
    expect(mockSpotPrices("DK2", "2026-12-26")).not.toEqual(
      dk1.map((p) => ({ ...p, zone: "DK2" })),
    );
    expect(
      mockSpotPrices("DK1", "2026-12-27").map((p) => p.spotDkkPerKwh),
    ).not.toEqual(dk1.map((p) => p.spotDkkPerKwh));
  });

  test("evenings cost more than nights", () => {
    const points = mockSpotPrices("DK1", "2026-12-26");
    expect(averageBetween(points, 17, 21)).toBeGreaterThan(
      averageBetween(points, 1, 5) * 1.5,
    );
  });

  test("prices stay in a realistic range all year", () => {
    for (const date of [
      "2026-01-15",
      "2026-04-15",
      "2026-07-15",
      "2026-10-15",
    ]) {
      for (const zone of ["DK1", "DK2"] as const) {
        for (const p of mockSpotPrices(zone, date)) {
          expect(p.spotDkkPerKwh).toBeGreaterThan(-0.5);
          expect(p.spotDkkPerKwh).toBeLessThan(3);
        }
      }
    }
  });
});
