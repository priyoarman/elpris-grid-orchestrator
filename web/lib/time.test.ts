import { describe, expect, test } from "vitest";
import {
  addDays,
  dayBounds,
  formatClock,
  formatDate,
  formatDuration,
  formatTime,
  minutesSinceMidnight,
  parseDateKey,
  toDateKey,
} from "./time";

const HOUR = 60 * 60 * 1000;

describe("formatTime", () => {
  test("adds 1 hour in winter (CET)", () => {
    expect(formatTime(new Date("2026-12-26T12:00:00Z"))).toBe("13.00");
  });

  test("adds 2 hours in summer (CEST)", () => {
    expect(formatTime(new Date("2026-07-01T12:00:00Z"))).toBe("14.00");
  });

  test("shows midnight as 00.00, not 24.00", () => {
    expect(formatTime(new Date("2026-12-25T23:00:00Z"))).toBe("00.00");
  });
});

describe("formatDate", () => {
  test("uses the Copenhagen date", () => {
    expect(formatDate(new Date("2026-03-29T10:00:00Z"))).toBe("Sun, 29 Mar");
  });
});

describe("toDateKey", () => {
  test("late UTC evening is already the next day in Copenhagen", () => {
    expect(toDateKey(new Date("2026-12-25T23:30:00Z"))).toBe("2026-12-26");
  });

  test("the same instant earlier is still the same day", () => {
    expect(toDateKey(new Date("2026-12-25T22:30:00Z"))).toBe("2026-12-25");
  });
});

describe("addDays", () => {
  test("crosses month and year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("dayBounds", () => {
  test("a normal winter day starts at 23:00 UTC the day before", () => {
    const { start, end } = dayBounds("2026-12-26");
    expect(start.toISOString()).toBe("2026-12-25T23:00:00.000Z");
    expect(end.getTime() - start.getTime()).toBe(24 * HOUR);
  });

  test("the spring clock change day is only 23 hours long", () => {
    const { start, end } = dayBounds("2026-03-29");
    expect(start.toISOString()).toBe("2026-03-28T23:00:00.000Z");
    expect(end.toISOString()).toBe("2026-03-29T22:00:00.000Z");
    expect(end.getTime() - start.getTime()).toBe(23 * HOUR);
  });

  test("the autumn clock change day is 25 hours long", () => {
    const { start, end } = dayBounds("2026-10-25");
    expect(start.toISOString()).toBe("2026-10-24T22:00:00.000Z");
    expect(end.getTime() - start.getTime()).toBe(25 * HOUR);
  });
});

describe("minutesSinceMidnight", () => {
  test("uses Copenhagen wall-clock time", () => {
    expect(minutesSinceMidnight(new Date("2026-12-26T13:15:00Z"))).toBe(855);
  });

  test("jumps from 01.45 to 03.00 when clocks go forward", () => {
    expect(minutesSinceMidnight(new Date("2026-03-29T00:45:00Z"))).toBe(105);
    expect(minutesSinceMidnight(new Date("2026-03-29T01:00:00Z"))).toBe(180);
  });
});

describe("parseDateKey", () => {
  test("accepts a real date", () => {
    expect(parseDateKey("2026-12-01", "2026-12-29")).toBe("2026-12-01");
    expect(parseDateKey("2028-02-29", "2026-12-29")).toBe("2028-02-29"); // leap year
  });

  test("anything else gives the fallback", () => {
    for (const bad of [
      undefined,
      "",
      "yesterday",
      "2026-2-1",
      "2026-02-30",
      "2027-02-29",
    ]) {
      expect(parseDateKey(bad, "2026-12-29"), String(bad)).toBe("2026-12-29");
    }
  });

  test("uses the first value if the parameter appears twice", () => {
    expect(parseDateKey(["2026-12-01", "2026-12-02"], "x")).toBe("2026-12-01");
  });
});

describe("formatClock and formatDuration", () => {
  test("Danish clock style", () => {
    expect(formatClock("22:00")).toBe("22.00");
  });

  test("hours and minutes", () => {
    expect([45, 60, 210, 1440].map(formatDuration)).toEqual([
      "45 min",
      "1 h",
      "3 h 30 min",
      "24 h",
    ]);
  });
});
