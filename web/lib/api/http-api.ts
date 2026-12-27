import { z } from "zod";
import {
  gridCompanySchema,
  pricePointSchema,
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
  /** GET a path and check the JSON with a schema. 404 becomes undefined. */
  async function get<T extends z.ZodType>(
    schema: T,
    path: string,
    params: Record<string, string> = {},
  ): Promise<z.infer<T> | undefined> {
    const url = new URL(path, baseUrl);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (response.status === 404) return undefined;
    if (!response.ok) throw new ApiError(response.status, url.toString());

    // parse() throws if the server sends something we don't expect.
    return schema.parse(await response.json());
  }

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
  };
}
