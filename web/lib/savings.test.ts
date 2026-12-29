import { expect, test } from "vitest";
import type { ScheduledRun } from "@/lib/domain";
import { summarizeSavings } from "./savings";

const run = (
  estimatedCostDkk: number,
  baselineCostDkk: number,
): ScheduledRun => ({
  deviceId: "x",
  start: new Date("2026-12-30T01:00:00Z"),
  end: new Date("2026-12-30T02:00:00Z"),
  estimatedCostDkk,
  baselineCostDkk,
});

test("adds up planned and straight-away costs", () => {
  expect(summarizeSavings([run(4, 20), run(5, 6)])).toEqual({
    planned: 9,
    straightAway: 26,
    saved: 17,
    perMonth: 510,
  });
});

test("no runs, no savings", () => {
  expect(summarizeSavings([])).toEqual({
    planned: 0,
    straightAway: 0,
    saved: 0,
    perMonth: 0,
  });
});
