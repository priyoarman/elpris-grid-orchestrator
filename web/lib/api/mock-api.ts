import { z } from "zod";
import {
  gridCompanySchema,
  pricePointSchema,
  tariffSchema,
  taxesSchema,
} from "@/lib/domain";
import { mockSpotPrices } from "@/lib/mock/spot-prices";
import { MOCK_GRID_COMPANIES, mockTariff, mockTaxes } from "@/lib/mock/tariffs";
import { addDays, minutesSinceMidnight, toDateKey } from "@/lib/time";
import type { Api } from "./api";

/** Tomorrow's day-ahead prices are published around 13.00 Copenhagen time. */
const PUBLISH_MINUTES = 13 * 60;

/**
 * Sends data through JSON and the schema, exactly like a real response.
 * That way a mistake that would break the real API also breaks mock mode.
 */
function asIfFromServer<T extends z.ZodType>(
  schema: T,
  data: unknown,
): z.infer<T> {
  return schema.parse(JSON.parse(JSON.stringify(data)));
}

export function createMockApi({ now = () => new Date() } = {}): Api {
  function isPublished(date: string): boolean {
    const today = toDateKey(now());
    const tomorrow = addDays(today, 1);
    if (date <= today) return true;
    if (date === tomorrow)
      return minutesSinceMidnight(now()) >= PUBLISH_MINUTES;
    return false;
  }

  return {
    async getSpotPrices(zone, date) {
      if (!isPublished(date)) return [];
      return asIfFromServer(
        z.array(pricePointSchema),
        mockSpotPrices(zone, date),
      );
    },

    async getGridCompanies() {
      return asIfFromServer(z.array(gridCompanySchema), MOCK_GRID_COMPANIES);
    },

    async getTariff(gridCompanyId, date) {
      const tariff = mockTariff(gridCompanyId, date);
      return tariff && asIfFromServer(tariffSchema, tariff);
    },

    async getTaxes(date) {
      const taxes = mockTaxes(date);
      return taxes && asIfFromServer(taxesSchema, taxes);
    },
  };
}
