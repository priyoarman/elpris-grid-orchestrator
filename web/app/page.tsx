import { AutoRefresh } from "@/components/auto-refresh";
import {
  CurrentPriceCard,
  type BreakdownRow,
} from "@/components/current-price-card";
import { PageHeader } from "@/components/page-header";
import { PriceChart } from "@/components/price-chart";
import { PriceModeToggle } from "@/components/price-mode-toggle";
import { getApi } from "@/lib/api";
import { buildChartData } from "@/lib/chart";
import type { PricePoint, Tariff, Taxes } from "@/lib/domain";
import { findSlotIndex, priceLevel, slotEnd, withVat } from "@/lib/prices";
import { getSettings } from "@/lib/settings-server";
import { addDays, toDateKey } from "@/lib/time";
import { parsePriceMode, priceBreakdown } from "@/lib/total-price";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({ searchParams }: Props) {
  const [settings, query] = await Promise.all([getSettings(), searchParams]);
  const now = new Date();
  const today = toDateKey(now);
  const tomorrow = addDays(today, 1);
  const { zone, gridCompanyId, includeVat } = settings;

  // Everything at once; each day gets its own tariff and taxes, because
  // tomorrow can be in a new season (1 Apr / 1 Oct) or tax year.
  const api = getApi();
  const [
    prices,
    tomorrowPrices,
    companies,
    tariffToday,
    taxesToday,
    tariffTomorrow,
    taxesTomorrow,
  ] = await Promise.all([
    api.getSpotPrices(zone, today),
    api.getSpotPrices(zone, tomorrow),
    api.getGridCompanies(),
    api.getTariff(gridCompanyId, today),
    api.getTaxes(today),
    api.getTariff(gridCompanyId, tomorrow),
    api.getTaxes(tomorrow),
  ]);

  // Total needs a tariff and taxes for every day we show.
  const totalAvailable = Boolean(
    tariffToday &&
    taxesToday &&
    (tomorrowPrices.length === 0 || (tariffTomorrow && taxesTomorrow)),
  );
  const asked = parsePriceMode(query.price);
  const mode = totalAvailable ? asked : "spot";

  /** The price to show for a slot, for one day's tariff and taxes. */
  function pricer(tariff?: Tariff, taxes?: Taxes) {
    const vatRate = includeVat ? (taxes?.vatRate ?? 0) : 0;
    return (p: PricePoint) =>
      mode === "total" && tariff && taxes
        ? priceBreakdown(p, tariff, taxes, includeVat).total
        : withVat(p.spotDkkPerKwh, vatRate);
  }
  const priceToday = pricer(tariffToday, taxesToday);

  const index = findSlotIndex(prices, now);
  const current = prices[index];
  const next = prices[index + 1];
  const company = companies.find((c) => c.id === gridCompanyId);

  let breakdown: BreakdownRow[] | undefined;
  if (mode === "total" && current && tariffToday && taxesToday) {
    const b = priceBreakdown(current, tariffToday, taxesToday, includeVat);
    breakdown = [
      { label: "Spot price", value: b.spot },
      {
        label: `Grid tariff (${company?.name ?? gridCompanyId})`,
        value: b.gridTariff,
      },
      { label: "Electricity tax (elafgift)", value: b.electricityTax },
      { label: "Energinet fees", value: b.energinet },
      ...(includeVat
        ? [{ label: `VAT ${taxesToday.vatRate * 100} %`, value: b.vat }]
        : []),
      { label: "Total", value: b.total },
    ];
  }

  const chart = buildChartData(
    [
      { label: "Today", points: prices, priceOf: priceToday },
      {
        label: "Tomorrow",
        points: tomorrowPrices,
        priceOf: pricer(tariffTomorrow, taxesTomorrow),
      },
    ],
    now,
  );
  const name = mode === "total" ? "Total price" : "Spot price";
  const vatText = includeVat ? "incl. VAT" : "excl. VAT";

  return (
    <section className="flex flex-col gap-6">
      <AutoRefresh />
      <PageHeader
        title="Dashboard"
        description="Electricity prices for your zone, right now and today."
      />

      {totalAvailable ? (
        <PriceModeToggle mode={mode} />
      ) : (
        <p className="text-sm text-muted">
          Showing the spot price: there is no tariff for your grid company yet.
        </p>
      )}

      {current ? (
        <CurrentPriceCard
          title={`${name} right now`}
          zone={zone}
          price={priceToday(current)}
          includeVat={includeVat}
          start={current.start}
          end={slotEnd(current)}
          level={priceLevel(priceToday(current), prices.map(priceToday))}
          nextPrice={next && priceToday(next)}
          breakdown={breakdown}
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
              ? `${name}, today and tomorrow`
              : `${name} today`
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
