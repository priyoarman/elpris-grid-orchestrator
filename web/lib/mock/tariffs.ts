import type { GridCompany, Tariff, Taxes } from "@/lib/domain";
import type { DateKey } from "@/lib/time";

/*
 * Fake grid tariffs and taxes, in DKK per kWh excluding VAT.
 * The NUMBERS ARE ROUGH PLACEHOLDERS, not official prices. They only have the
 * right shape. Real values come from the API in step 33.
 *
 * Danish grid companies use three price levels each day:
 *   lavlast (low)    00–06
 *   højlast (high)   06–17 and 21–24
 *   spidslast (peak) 17–21  <- when everyone cooks and charges
 * Winter prices (from 1 October) are higher than summer (from 1 April).
 */

export const MOCK_GRID_COMPANIES: GridCompany[] = [
  { id: "n1", name: "N1", zone: "DK1" },
  { id: "trefor", name: "TREFOR El-net", zone: "DK1" },
  { id: "radius", name: "Radius Elnet", zone: "DK2" },
  { id: "cerius", name: "Cerius", zone: "DK2" },
];

type Levels = { low: number; high: number; peak: number };

/** Turns the three levels into 24 hourly prices. */
function hourly({ low, high, peak }: Levels): number[] {
  return Array.from({ length: 24 }, (_, hour) => {
    if (hour < 6) return low;
    if (hour >= 17 && hour < 21) return peak;
    return high;
  });
}

function seasons(
  gridCompanyId: string,
  winter: Levels,
  summer: Levels,
): Tariff[] {
  return [
    { gridCompanyId, validFrom: "2025-10-01", hourlyDkkPerKwh: hourly(winter) },
    { gridCompanyId, validFrom: "2026-04-01", hourlyDkkPerKwh: hourly(summer) },
    { gridCompanyId, validFrom: "2026-10-01", hourlyDkkPerKwh: hourly(winter) },
  ];
}

export const MOCK_TARIFFS: Tariff[] = [
  ...seasons(
    "n1",
    { low: 0.11, high: 0.33, peak: 0.98 },
    { low: 0.11, high: 0.17, peak: 0.44 },
  ),
  ...seasons(
    "trefor",
    { low: 0.1, high: 0.3, peak: 0.9 },
    { low: 0.1, high: 0.15, peak: 0.4 },
  ),
  ...seasons(
    "radius",
    { low: 0.14, high: 0.41, peak: 1.23 },
    { low: 0.14, high: 0.21, peak: 0.55 },
  ),
  ...seasons(
    "cerius",
    { low: 0.13, high: 0.39, peak: 1.16 },
    { low: 0.13, high: 0.2, peak: 0.52 },
  ),
];

export const MOCK_TAXES: Taxes[] = [
  {
    validFrom: "2025-01-01",
    electricityTaxDkkPerKwh: 0.72,
    transmissionTariffDkkPerKwh: 0.07,
    systemTariffDkkPerKwh: 0.06,
    vatRate: 0.25,
  },
  {
    validFrom: "2026-01-01",
    electricityTaxDkkPerKwh: 0.01,
    transmissionTariffDkkPerKwh: 0.07,
    systemTariffDkkPerKwh: 0.06,
    vatRate: 0.25,
  },
];

/** The newest item that has started on `date`, or undefined if none has. */
function inEffectOn<T extends { validFrom: DateKey }>(
  items: T[],
  date: DateKey,
): T | undefined {
  // "YYYY-MM-DD" strings sort the same way as the dates they describe.
  return items
    .filter((item) => item.validFrom <= date)
    .sort((a, b) => a.validFrom.localeCompare(b.validFrom))
    .at(-1);
}

/** The tariff a grid company charges on a Copenhagen day. */
export function mockTariff(
  gridCompanyId: string,
  date: DateKey,
): Tariff | undefined {
  return inEffectOn(
    MOCK_TARIFFS.filter((t) => t.gridCompanyId === gridCompanyId),
    date,
  );
}

/** The taxes and VAT that apply on a Copenhagen day. */
export function mockTaxes(date: DateKey): Taxes | undefined {
  return inEffectOn(MOCK_TAXES, date);
}
