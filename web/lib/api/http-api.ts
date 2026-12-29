import { z } from "zod";
import {
  deviceSchema,
  gridCompanySchema,
  pricePointSchema,
  scheduleSchema,
  tariffSchema,
  taxesSchema,
} from "@/lib/domain";
import type { Api } from "./api";

/** The server answered, but not with success. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`API request failed with ${status}: ${url}`);
    this.name = "ApiError";
  }
}

type Options = {
  baseUrl: string;
  /** Swappable so tests can fake the network. */
  fetch?: typeof fetch;
};

/*
 * Talks to the .NET backend. The paths are provisional: they get lined up
 * with the real endpoints in steps 31–32.
 */
export function createHttpApi({
  baseUrl,
  fetch = globalThis.fetch,
}: Options): Api {
  /** Sends a request. 404 becomes undefined; other errors throw an ApiError. */
  async function send(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    {
      params = {},
      body,
    }: { params?: Record<string, string>; body?: unknown } = {},
  ): Promise<Response | undefined> {
    const url = new URL(path, baseUrl);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const headers: Record<string, string> = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.status === 404) return undefined;
    if (!response.ok) throw new ApiError(response.status, url.toString());
    return response;
  }

  /** Reads the JSON answer and checks it. parse() throws on unexpected data. */
  async function read<T extends z.ZodType>(
    schema: T,
    response: Response | undefined,
  ): Promise<z.infer<T> | undefined> {
    return response && schema.parse(await response.json());
  }

  /** GET and check the answer. */
  async function get<T extends z.ZodType>(
    schema: T,
    path: string,
    params: Record<string, string> = {},
  ): Promise<z.infer<T> | undefined> {
    return read(schema, await send("GET", path, { params }));
  }

  const devicePath = (id: string) => `/devices/${encodeURIComponent(id)}`;

  return {
    async getSpotPrices(zone, date) {
      return (
        (await get(z.array(pricePointSchema), "/prices", { zone, date })) ?? []
      );
    },

    async getGridCompanies() {
      return (await get(z.array(gridCompanySchema), "/grid-companies")) ?? [];
    },

    getTariff(gridCompanyId, date) {
      return get(tariffSchema, "/tariffs", { gridCompanyId, date });
    },

    getTaxes(date) {
      return get(taxesSchema, "/taxes", { date });
    },

    async getDevices() {
      return (await get(z.array(deviceSchema), "/devices")) ?? [];
    },

    async createDevice(input) {
      const response = await send("POST", "/devices", { body: input });
      const created = await read(deviceSchema, response);
      if (!created) throw new ApiError(404, "/devices");
      return created;
    },

    async updateDevice(device) {
      const response = await send("PUT", devicePath(device.id), {
        body: device,
      });
      return read(deviceSchema, response);
    },

    async deleteDevice(id) {
      return (await send("DELETE", devicePath(id))) !== undefined;
    },

    async getSchedule(zone, gridCompanyId, date) {
      const schedule = await get(scheduleSchema, "/schedule", {
        zone,
        gridCompanyId,
        date,
      });
      return schedule ?? { date, zone, runs: [], unplanned: [] };
    },
  };
}
