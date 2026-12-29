import type { Device, ScheduledRun, UnplannedReason } from "@/lib/domain";
import {
  addDays,
  minutesSinceMidnight,
  toDateKey,
  type DateKey,
} from "@/lib/time";
import { findWindows, type PricedSlot } from "@/lib/windows";

/*
 * A deliberately simple planner, used in mock mode until the .NET scheduler
 * (step 35): each device runs ONCE, in the cheapest unbroken stretch of its
 * run time inside its allowed window.
 */

export type DayPlan = {
  runs: ScheduledRun[];
  unplanned: { deviceId: string; reason: UnplannedReason }[];
};

const toMinutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/**
 * Is this slot inside the device's window that starts on `date`?
 * "From" 22:00 "until" 07:00 runs into the next morning; the same time twice
 * means a full 24 hours from "from".
 */
function inWindow(device: Device, date: DateKey, slot: PricedSlot): boolean {
  const from = toMinutes(device.window.from);
  const until = toMinutes(device.window.until);
  const day = toDateKey(slot.start);
  const m = minutesSinceMidnight(slot.start);

  if (until > from) return day === date && m >= from && m < until;
  // Overnight (or all day): the evening of `date`, then the next morning.
  return (day === date && m >= from) || (day === addDays(date, 1) && m < until);
}

/**
 * Plans every device for the windows starting on `date`.
 * `slots`: priced 15-minute slots for `date` and, if published, the next day.
 */
export function planDay(
  devices: Device[],
  slots: PricedSlot[],
  date: DateKey,
): DayPlan {
  const hasNextDay = slots.some((s) => toDateKey(s.start) === addDays(date, 1));
  const hasDay = slots.some((s) => toDateKey(s.start) === date);
  const plan: DayPlan = { runs: [], unplanned: [] };

  for (const device of devices) {
    const crossesMidnight =
      toMinutes(device.window.until) <= toMinutes(device.window.from);
    if (!hasDay || (crossesMidnight && !hasNextDay)) {
      plan.unplanned.push({
        deviceId: device.id,
        reason: "waiting-for-prices",
      });
      continue;
    }

    const windowSlots = slots.filter((s) => inWindow(device, date, s));
    const best = findWindows(windowSlots, device.runMinutes / 15)?.cheapest;
    if (!best) {
      plan.unplanned.push({ deviceId: device.id, reason: "does-not-fit" });
      continue;
    }

    // kWh = kW × hours; cost = kWh × average price
    const kWh = device.powerKw * (device.runMinutes / 60);
    // The comparison: start as soon as the window opens (just plugging in).
    const straightAway = windowSlots.slice(0, device.runMinutes / 15);
    const straightAwayAverage =
      straightAway.reduce((sum, s) => sum + s.price, 0) / straightAway.length;

    plan.runs.push({
      deviceId: device.id,
      start: best.start,
      end: best.end,
      estimatedCostDkk: best.average * kWh,
      baselineCostDkk: straightAwayAverage * kWh,
    });
  }
  return plan;
}
