import type { PricePoint, Tariff, Taxes } from "@/lib/domain";
import { withVat } from "@/lib/prices";
import { minutesSinceMidnight } from "@/lib/time";

/** Which price the dashboard shows. */
export type PriceMode = "total" | "spot";

/** Reads ?price=... from the URL. Anything unexpected means "total". */
export function parsePriceMode(
  value: string | string[] | undefined,
): PriceMode {
  const first = Array.isArray(value) ? value[0] : value;
  return first === "spot" ? "spot" : "total";
}

/** Everything that makes up the price of one kWh in one slot, in DKK. */
export type PriceBreakdown = {
  spot: number;
  gridTariff: number; // the grid company's fee for this hour
  electricityTax: number; // elafgift
  energinet: number; // nettarif + systemtarif
  vat: number; // 0 if VAT is not included
  total: number;
};

/**
 * The full price for one slot. The grid tariff depends on the Copenhagen
 * hour (17–21 is the expensive peak); VAT is charged on the whole sum.
 */
export function priceBreakdown(
  point: PricePoint,
  tariff: Tariff,
  taxes: Taxes,
  includeVat: boolean,
): PriceBreakdown {
  const hour = Math.floor(minutesSinceMidnight(point.start) / 60);
  const parts = {
    spot: point.spotDkkPerKwh,
    gridTariff: tariff.hourlyDkkPerKwh[hour],
    electricityTax: taxes.electricityTaxDkkPerKwh,
    energinet: taxes.transmissionTariffDkkPerKwh + taxes.systemTariffDkkPerKwh,
  };
  const beforeVat =
    parts.spot + parts.gridTariff + parts.electricityTax + parts.energinet;
  const vat = includeVat ? beforeVat * taxes.vatRate : 0;
  return { ...parts, vat, total: beforeVat + vat };
}

/**
 * A function that gives the price to show for a slot on one day.
 * "total" needs that day's tariff and taxes; without them it shows spot.
 */
export function pricerFor(
  mode: PriceMode,
  includeVat: boolean,
  tariff?: Tariff,
  taxes?: Taxes,
): (point: PricePoint) => number {
  const vatRate = includeVat ? (taxes?.vatRate ?? 0) : 0;
  return (p) =>
    mode === "total" && tariff && taxes
      ? priceBreakdown(p, tariff, taxes, includeVat).total
      : withVat(p.spotDkkPerKwh, vatRate);
}
