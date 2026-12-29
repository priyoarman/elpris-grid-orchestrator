import { describe, expect, test } from "vitest";
import { mockSpotPrices } from "@/lib/mock/spot-prices";
import { buildChartData, niceTicks } from "./chart";

describe("niceTicks", () => {
  test("picks round values that cover the range", () => {
    expect(niceTicks(0, 1.83)).toEqual([0, 0.5, 1, 1.5, 2]);
    expect(niceTicks(0, 0.9)).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });

  test("goes below zero for negative prices", () => {
    expect(niceTicks(-0.18, 1.04)).toEqual([-0.5, 0, 0.5, 1, 1.5]);
  });

  test("has no floating-point noise", () => {
    for (const v of niceTicks(0, 0.7)) {
      expect(String(v).length).toBeLessThan(6);
    }
  });
});

describe("buildChartData", () => {
  const today = mockSpotPrices("DK1", "2026-12-29");
  const tomorrow = mockSpotPrices("DK1", "2026-12-30");
  const noon = new Date("2026-12-29T11:00:00Z"); // 12.00 in Copenhagen

  test("puts both days on one axis and marks where each begins", () => {
    const data = buildChartData(
      [
        { label: "Today", points: today },
        { label: "Tomorrow", points: tomorrow },
      ],
      noon,
      0,
    );
    expect(data.slots).toHaveLength(192);
    expect(data.days).toEqual([
      { index: 0, label: "Today" },
      { index: 96, label: "Tomorrow" },
    ]);
    // Two days: a label every 6 hours.
    expect(data.xTicks.map((t) => t.label)).toEqual([
      "00",
      "06",
      "12",
      "18",
      "00",
      "06",
      "12",
      "18",
    ]);
  });

  test("skips a day with no prices yet", () => {
    const data = buildChartData(
      [
        { label: "Today", points: today },
        { label: "Tomorrow", points: [] },
      ],
      noon,
      0,
    );
    expect(data.days).toEqual([{ index: 0, label: "Today" }]);
    expect(data.xTicks).toHaveLength(8); // every 3 hours
  });

  test("places 'now' in slot units", () => {
    const data = buildChartData([{ label: "Today", points: today }], noon, 0);
    expect(data.nowX).toBe(48); // 12.00 = slot 48
    const tomorrowOnly = buildChartData(
      [{ label: "Tomorrow", points: tomorrow }],
      noon,
      0,
    );
    expect(tomorrowOnly.nowX).toBeNull();
  });

  test("adds VAT and formats labels on the server", () => {
    const data = buildChartData(
      [{ label: "Today", points: today }],
      noon,
      0.25,
    );
    expect(data.slots[0].price).toBeCloseTo(today[0].spotDkkPerKwh * 1.25);
    expect(data.slots[48].timeLabel).toBe("Tue, 29 Dec · 12.00–12.15");
  });

  test("the clock-change day has 92 slots and its ticks follow local time", () => {
    const data = buildChartData(
      [{ label: "Today", points: mockSpotPrices("DK1", "2026-03-29") }],
      new Date("2026-03-29T10:00:00Z"),
      0,
    );
    expect(data.slots).toHaveLength(92);
    // 02.00 never happens that day, so the 03 tick still appears on time.
    expect(data.xTicks.map((t) => t.label)).toEqual([
      "00",
      "03",
      "06",
      "09",
      "12",
      "15",
      "18",
      "21",
    ]);
  });

  test("the axis covers all prices", () => {
    const data = buildChartData([{ label: "Today", points: today }], noon, 0);
    for (const s of data.slots) {
      expect(s.price).toBeGreaterThanOrEqual(data.yMin);
      expect(s.price).toBeLessThanOrEqual(data.yMax);
    }
  });
});
