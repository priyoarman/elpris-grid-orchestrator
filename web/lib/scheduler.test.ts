import { describe, expect, test } from "vitest";
import type { Device } from "@/lib/domain";
import { mockSpotPrices } from "@/lib/mock/spot-prices";
import { formatTime } from "@/lib/time";
import { planDay } from "./scheduler";
import type { PricedSlot } from "./windows";

/**
 * Every slot costs 1 kr., except a cheap dip (0.2 kr.) between two
 * Copenhagen clock times on a given day. Uses real slot times, DST included.
 */
function prices(
  days: string[],
  dip?: { day: string; from: string; until: string },
) {
  return days.flatMap((day) =>
    mockSpotPrices("DK1", day).map((p): PricedSlot => {
      const t = formatTime(p.start).replace(".", ":");
      const cheap = dip && dip.day === day && t >= dip.from && t < dip.until;
      return { start: p.start, price: cheap ? 0.2 : 1 };
    }),
  );
}

const car: Device = {
  id: "car",
  name: "Car",
  kind: "ev",
  powerKw: 10,
  runMinutes: 120,
  window: { from: "22:00", until: "07:00" },
};
const dishwasher: Device = {
  id: "dish",
  name: "Dishwasher",
  kind: "other",
  powerKw: 2,
  runMinutes: 60,
  window: { from: "08:00", until: "16:00" },
};

const times = (run: { start: Date; end: Date }) =>
  `${formatTime(run.start)}–${formatTime(run.end)}`;

describe("planDay", () => {
  test("runs an overnight device in the cheapest stretch after midnight", () => {
    const slots = prices(["2026-12-29", "2026-12-30"], {
      day: "2026-12-30",
      from: "02:00",
      until: "04:00",
    });
    const plan = planDay([car], slots, "2026-12-29");

    expect(plan.unplanned).toEqual([]);
    expect(times(plan.runs[0])).toBe("02.00–04.00");
    // 10 kW × 2 h × 0.20 kr.
    expect(plan.runs[0].estimatedCostDkk).toBeCloseTo(4);
  });

  test("never runs outside the window, even if it is cheaper there", () => {
    // The dip is at 17–18, outside the dishwasher's 08–16 window.
    const slots = prices(["2026-12-29"], {
      day: "2026-12-29",
      from: "17:00",
      until: "18:00",
    });
    const run = planDay([dishwasher], slots, "2026-12-29").runs[0];
    expect(run.start.getTime()).toBeGreaterThanOrEqual(
      slots.find((s) => formatTime(s.start) === "08.00")!.start.getTime(),
    );
    expect(formatTime(run.end) <= "16.00").toBe(true);
  });

  test("waits for tomorrow's prices when the window crosses midnight", () => {
    const plan = planDay(
      [car, dishwasher],
      prices(["2026-12-29"]),
      "2026-12-29",
    );
    expect(plan.unplanned).toEqual([
      { deviceId: "car", reason: "waiting-for-prices" },
    ]);
    expect(plan.runs.map((r) => r.deviceId)).toEqual(["dish"]); // same-day window is fine
  });

  test("says when a run can't fit", () => {
    // The window 22:00–23:00 is 1 hour; the run needs 2. (The form stops this,
    // but the planner must still be safe.)
    const short = { ...car, window: { from: "22:00", until: "23:00" } };
    const plan = planDay([short], prices(["2026-12-29"]), "2026-12-29");
    expect(plan.unplanned).toEqual([
      { deviceId: "car", reason: "does-not-fit" },
    ]);
  });

  test("an all-day window runs from 'from' until the same time next day", () => {
    const allDay = { ...dishwasher, window: { from: "06:00", until: "06:00" } };
    const slots = prices(["2026-12-29", "2026-12-30"], {
      day: "2026-12-30",
      from: "05:00",
      until: "06:00",
    });
    expect(times(planDay([allDay], slots, "2026-12-29").runs[0])).toBe(
      "05.00–06.00",
    );
  });

  test("the spring clock change: 02.00–03.00 doesn't exist, so the run skips it", () => {
    const slots = prices(["2026-03-28", "2026-03-29"], {
      day: "2026-03-29",
      from: "01:00",
      until: "04:00", // 01–02 and 03–04 exist; 02–03 does not
    });
    const run = planDay([car], slots, "2026-03-28").runs[0];
    // Two real hours of cheap power, back to back across the jump.
    expect(times(run)).toBe("01.00–04.00");
    expect(run.end.getTime() - run.start.getTime()).toBe(2 * 60 * 60 * 1000);
  });
});

describe("baseline cost", () => {
  test("is what the run would cost if started when the window opens", () => {
    const slots = prices(["2026-12-29", "2026-12-30"], {
      day: "2026-12-30",
      from: "02:00",
      until: "04:00",
    });
    const run = planDay([car], slots, "2026-12-29").runs[0];
    // Starting at 22.00 costs 1 kr. per kWh; the planned 02–04 run 0.20.
    expect(run.baselineCostDkk).toBeCloseTo(10 * 2 * 1); // 20 kr.
    expect(run.estimatedCostDkk).toBeCloseTo(10 * 2 * 0.2); // 4 kr.
  });

  test("equals the planned cost when the start of the window is cheapest", () => {
    const slots = prices(["2026-12-29", "2026-12-30"], {
      day: "2026-12-29",
      from: "22:00",
      until: "23:59",
    });
    const run = planDay([car], slots, "2026-12-29").runs[0];
    expect(run.baselineCostDkk).toBeCloseTo(run.estimatedCostDkk);
  });
});
