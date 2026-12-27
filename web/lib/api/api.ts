import type {
  GridCompany,
  PricePoint,
  Tariff,
  Taxes,
  Zone,
} from "@/lib/domain";
import type { DateKey } from "@/lib/time";

/**
 * Everything the app can ask for. Pages only talk to this interface,
 * so they don't know or care whether the data is fake or real.
 */
export interface Api {
  /** All 15-minute spot prices for a Copenhagen day. Empty if not published yet. */
  getSpotPrices(zone: Zone, date: DateKey): Promise<PricePoint[]>;
  getGridCompanies(): Promise<GridCompany[]>;
  /** The tariff in effect on a day, or undefined if there is none. */
  getTariff(gridCompanyId: string, date: DateKey): Promise<Tariff | undefined>;
  /** The taxes in effect on a day, or undefined if there are none. */
  getTaxes(date: DateKey): Promise<Taxes | undefined>;
}
