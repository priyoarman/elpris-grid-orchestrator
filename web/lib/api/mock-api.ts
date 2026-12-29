import { z } from "zod";
import {
  gridCompanySchema,
  pricePointSchema,
  scheduleSchema,
  tariffSchema,
  taxesSchema,
} from "@/lib/domain";
import { mockSpotPrices } from "@/lib/mock/spot-prices";
import { MOCK_GRID_COMPANIES, mockTariff, mockTaxes } from "@/lib/mock/tariffs";
import { planDay } from "@/lib/scheduler";
import { addDays, minutesSinceMidnight, toDateKey } from "@/lib/time";
import { pricerFor } from "@/lib/total-price";
import { join } from "node:path";
import type { Api } from "./api";
import { createDeviceFileStore } from "./device-file-store";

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

type MockOptions = {
  now?: () => Date;
  /** Where mock devices are saved. Default: $MOCK_DATA_DIR/devices.json, else web/.data/devices.json */
  deviceFile?: string;
  /** Pretend the network is slow (milliseconds), to see loading states. */
  delayMs?: number;
};

export function createMockApi({
  now = () => new Date(),
  deviceFile = join(
    process.env.MOCK_DATA_DIR ?? join(process.cwd(), ".data"),
    "devices.json",
  ),
  delayMs = 0,
}: MockOptions = {}): Api {
  const slow = () =>
    delayMs > 0 ? new Promise((done) => setTimeout(done, delayMs)) : undefined;
  const devices = createDeviceFileStore(deviceFile);

  function isPublished(date: string): boolean {
    const today = toDateKey(now());
    const tomorrow = addDays(today, 1);
    if (date <= today) return true;
    if (date === tomorrow)
      return minutesSinceMidnight(now()) >= PUBLISH_MINUTES;
    return false;
  }

  const api: Api = {
    async getSpotPrices(zone, date) {
      await slow();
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

    getDevices: async () => {
      await slow();
      return devices.list();
    },
    createDevice: (input) => devices.create(input),
    updateDevice: (device) => devices.update(device),
    deleteDevice: (id) => devices.remove(id),

    async getSchedule(zone, gridCompanyId, date) {
      const next = addDays(date, 1);
      const [devices, today, tomorrow] = await Promise.all([
        api.getDevices(),
        api.getSpotPrices(zone, date),
        api.getSpotPrices(zone, next),
      ]);
      // What you actually pay: total price incl. VAT, each day at its own rates.
      const priced = (points: typeof today, day: string) => {
        const price = pricerFor(
          "total",
          true,
          mockTariff(gridCompanyId, day),
          mockTaxes(day),
        );
        return points.map((p) => ({ start: p.start, price: price(p) }));
      };
      const plan = planDay(
        devices,
        [...priced(today, date), ...priced(tomorrow, next)],
        date,
      );
      return asIfFromServer(scheduleSchema, { date, zone, ...plan });
    },
  };
  return api;
}
