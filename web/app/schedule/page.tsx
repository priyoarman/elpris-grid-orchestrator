import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { PriceChart, type ChartLane } from "@/components/price-chart";
import { getApi } from "@/lib/api";
import { buildChartData } from "@/lib/chart";
import type { UnplannedReason } from "@/lib/domain";
import { formatDkk } from "@/lib/money";
import { summarizeSavings } from "@/lib/savings";
import { SLOT_MS } from "@/lib/prices";
import { getSettings } from "@/lib/settings-server";
import { addDays, formatDate, formatTime, toDateKey } from "@/lib/time";
import { pricerFor } from "@/lib/total-price";
import { runStatus } from "./run-status";
import { SavingsCard } from "./savings-card";

export const metadata: Metadata = { title: "Schedule" };

const REASONS: Record<UnplannedReason, string> = {
  "waiting-for-prices":
    "Waiting for tomorrow's prices, which are published around 13.00.",
  "does-not-fit": "Its run time doesn't fit in its allowed window.",
};

export default async function SchedulePage() {
  const { zone, gridCompanyId } = await getSettings();
  const now = new Date();
  const today = toDateKey(now);
  const tomorrow = addDays(today, 1);

  const api = getApi();
  const [schedule, devices, prices, tomorrowPrices, ...rates] =
    await Promise.all([
      api.getSchedule(zone, gridCompanyId, today),
      api.getDevices(),
      api.getSpotPrices(zone, today),
      api.getSpotPrices(zone, tomorrow),
      api.getTariff(gridCompanyId, today),
      api.getTaxes(today),
      api.getTariff(gridCompanyId, tomorrow),
      api.getTaxes(tomorrow),
    ]);
  const [tariffToday, taxesToday, tariffTomorrow, taxesTomorrow] = rates;

  // The scheduler plans with the total price incl. VAT, so the chart does too.
  const chart = buildChartData(
    [
      {
        label: "Today",
        points: prices,
        priceOf: pricerFor("total", true, tariffToday, taxesToday),
      },
      {
        label: "Tomorrow",
        points: tomorrowPrices,
        priceOf: pricerFor("total", true, tariffTomorrow, taxesTomorrow),
      },
    ],
    now,
  );

  const nameOf = new Map(devices.map((d) => [d.id, d.name]));
  const runOf = new Map(schedule.runs.map((r) => [r.deviceId, r]));
  const reasonOf = new Map(
    schedule.unplanned.map((u) => [u.deviceId, u.reason]),
  );
  const when = (start: Date, end: Date) =>
    `${formatDate(start)} · ${formatTime(start)}–${formatTime(end)}`;

  // Slot positions on the chart, counted from its first slot.
  const first = prices[0]?.start.getTime();
  const position = (t: Date) =>
    first === undefined ? 0 : (t.getTime() - first) / SLOT_MS;
  const lanes: ChartLane[] = schedule.runs.map((run) => ({
    label: nameOf.get(run.deviceId) ?? "Device",
    from: position(run.start),
    to: position(run.end),
    detail: `runs ${when(run.start, run.end)}`,
  }));

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Schedule"
        description="When each device runs, at the cheapest time in its window."
      />

      {schedule.runs.length > 0 && (
        <SavingsCard summary={summarizeSavings(schedule.runs)} />
      )}

      {devices.length === 0 ? (
        <p className="rounded-card border border-dashed border-border p-6 text-muted">
          No devices to plan yet.{" "}
          <Link
            href="/devices/new"
            className="font-medium text-foreground underline"
          >
            Add a device
          </Link>{" "}
          to see when it should run.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {devices.map((d) => {
            const run = runOf.get(d.id);
            const reason = reasonOf.get(d.id);
            return (
              <li
                key={d.id}
                className="flex flex-wrap items-baseline justify-between gap-4 rounded-card border border-border bg-surface p-4"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-sm text-muted">
                    {run
                      ? runStatus(run.start, run.end, now)
                      : REASONS[reason ?? "does-not-fit"]}
                  </span>
                </div>
                {run && (
                  <div className="flex flex-col items-end text-sm">
                    <span>
                      about{" "}
                      <span className="font-medium">
                        {formatDkk(run.estimatedCostDkk)}
                      </span>
                    </span>
                    {run.baselineCostDkk - run.estimatedCostDkk >= 0.005 && (
                      <span className="text-muted">
                        saves{" "}
                        {formatDkk(run.baselineCostDkk - run.estimatedCostDkk)}
                      </span>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {chart.slots.length > 0 && (
        <PriceChart
          data={chart}
          title="When devices run"
          unit="Total price, kr./kWh, incl. VAT"
          lanes={lanes}
        />
      )}
    </section>
  );
}
