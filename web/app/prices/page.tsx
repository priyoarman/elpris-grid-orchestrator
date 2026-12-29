import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PriceChart } from "@/components/price-chart";
import { PriceModeToggle } from "@/components/price-mode-toggle";
import { getApi } from "@/lib/api";
import { buildChartData } from "@/lib/chart";
import { summarizeDay } from "@/lib/day-summary";
import { formatKrPerKwh } from "@/lib/money";
import { SLOT_MS } from "@/lib/prices";
import { getSettings } from "@/lib/settings-server";
import {
  addDays,
  formatDate,
  formatTime,
  parseDateKey,
  toDateKey,
} from "@/lib/time";
import { parsePriceMode, pricerFor } from "@/lib/total-price";
import { DatePicker } from "./date-picker";
import { DaySummaryCard } from "./day-summary-card";

export const metadata: Metadata = { title: "Prices" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PricesPage({ searchParams }: Props) {
  const [settings, query] = await Promise.all([getSettings(), searchParams]);
  const { zone, gridCompanyId, includeVat } = settings;
  const now = new Date();
  const today = toDateKey(now);
  const tomorrow = addDays(today, 1);
  const date = parseDateKey(query.date, today);

  const api = getApi();
  const [prices, tariff, taxes] = await Promise.all([
    api.getSpotPrices(zone, date),
    api.getTariff(gridCompanyId, date),
    api.getTaxes(date),
  ]);

  const totalAvailable = Boolean(tariff && taxes);
  const mode = totalAvailable ? parsePriceMode(query.price) : "spot";
  const priceOf = pricerFor(mode, includeVat, tariff, taxes);
  const name = mode === "total" ? "Total price" : "Spot price";
  const vatText = includeVat ? "incl. VAT" : "excl. VAT";

  // Keep the other choice when one of them changes.
  const modeParam: Record<string, string> =
    mode === "spot" ? { price: "spot" } : {};
  const dateParam: Record<string, string> = date === today ? {} : { date };

  const summary = summarizeDay(prices, priceOf);
  // "Now" only makes sense on today's chart; buildChartData hides it otherwise.
  const chart = buildChartData([{ label: "", points: prices, priceOf }], now);
  /** "14.15–14.30" for the slot that starts at `start`. */
  const slotTime = (start: Date) =>
    `${formatTime(start)}–${formatTime(new Date(start.getTime() + SLOT_MS))}`;

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Prices"
        description="Look back at any day's prices for your zone."
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <DatePicker
          date={date}
          previous={addDays(date, -1)}
          next={addDays(date, 1)}
          max={tomorrow}
          keep={modeParam}
        />
        {totalAvailable && (
          <PriceModeToggle mode={mode} path="/prices" keep={dateParam} />
        )}
      </div>

      {summary ? (
        <>
          <DaySummaryCard
            stats={[
              { label: "Average", price: formatKrPerKwh(summary.average) },
              {
                label: "Lowest",
                price: formatKrPerKwh(summary.lowest.price),
                time: slotTime(summary.lowest.start),
              },
              {
                label: "Highest",
                price: formatKrPerKwh(summary.highest.price),
                time: slotTime(summary.highest.start),
              },
            ]}
          />
          <PriceChart
            data={chart}
            title={`${name}, ${formatDate(prices[0].start)}`}
            unit={`kr./kWh, ${vatText}`}
          />
        </>
      ) : (
        <EmptyState
          title={date > today ? "Not published yet" : "No prices for this day"}
          action={{ href: "/prices", label: "Show today" }}
        >
          {date > today
            ? "Prices for a day are published the day before, around 13.00."
            : "There is no price data for this day."}
        </EmptyState>
      )}
    </section>
  );
}
