import { AutoRefresh } from "@/components/auto-refresh";
import { CurrentPriceCard } from "@/components/current-price-card";
import { PriceChart } from "@/components/price-chart";
import { PageHeader } from "@/components/page-header";
import { getApi } from "@/lib/api";
import { buildChartData } from "@/lib/chart";
import { findSlotIndex, priceLevel, slotEnd, withVat } from "@/lib/prices";
import { getSettings } from "@/lib/settings-server";
import { addDays, toDateKey } from "@/lib/time";

export default async function DashboardPage() {
  const settings = await getSettings();
  const now = new Date();
  const today = toDateKey(now);

  const api = getApi();
  const [prices, tomorrowPrices, taxes] = await Promise.all([
    api.getSpotPrices(settings.zone, today),
    api.getSpotPrices(settings.zone, addDays(today, 1)),
    api.getTaxes(today),
  ]);

  const vatRate = settings.includeVat ? (taxes?.vatRate ?? 0) : 0;
  const index = findSlotIndex(prices, now);
  const current = prices[index];
  const next = prices[index + 1];

  const chart = buildChartData(
    [
      { label: "Today", points: prices },
      { label: "Tomorrow", points: tomorrowPrices },
    ],
    now,
    vatRate,
  );
  const vatText = settings.includeVat ? "incl. VAT" : "excl. VAT";

  return (
    <section className="flex flex-col gap-6">
      <AutoRefresh />
      <PageHeader
        title="Dashboard"
        description="Electricity prices for your zone, right now and today."
      />

      {current ? (
        <CurrentPriceCard
          zone={settings.zone}
          price={withVat(current.spotDkkPerKwh, vatRate)}
          includeVat={settings.includeVat}
          start={current.start}
          end={slotEnd(current)}
          level={priceLevel(
            current.spotDkkPerKwh,
            prices.map((p) => p.spotDkkPerKwh),
          )}
          nextPrice={next && withVat(next.spotDkkPerKwh, vatRate)}
        />
      ) : (
        // Proper loading, empty and error states come in step 23.
        <p className="text-muted">No price for right now yet.</p>
      )}

      {chart.slots.length > 0 && (
        <PriceChart
          data={chart}
          title={
            tomorrowPrices.length > 0
              ? "Spot price, today and tomorrow"
              : "Spot price today"
          }
          unit={`kr./kWh, ${vatText}`}
        />
      )}
      {tomorrowPrices.length === 0 && (
        <p className="text-sm text-muted">
          Tomorrow&apos;s prices are published around 13.00.
        </p>
      )}
    </section>
  );
}
