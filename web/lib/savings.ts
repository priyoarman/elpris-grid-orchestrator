import type { ScheduledRun } from "@/lib/domain";

/** A rough month, for "if every day were like today". */
export const DAYS_PER_MONTH = 30;

export type SavingsSummary = {
  planned: number; // what the planned runs cost
  straightAway: number; // what they'd cost starting when each window opens
  saved: number;
  perMonth: number; // saved × 30: a rough guide, not a promise
};

/** Adds up the planned runs. Unplanned devices aren't counted. */
export function summarizeSavings(runs: ScheduledRun[]): SavingsSummary {
  const planned = runs.reduce((sum, r) => sum + r.estimatedCostDkk, 0);
  const straightAway = runs.reduce((sum, r) => sum + r.baselineCostDkk, 0);
  const saved = straightAway - planned;
  return { planned, straightAway, saved, perMonth: saved * DAYS_PER_MONTH };
}
