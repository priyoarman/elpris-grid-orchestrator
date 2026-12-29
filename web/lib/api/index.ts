import type { Api } from "./api";
import { createHttpApi } from "./http-api";
import { createMockApi } from "./mock-api";

export type { Api } from "./api";
export { ApiError } from "./http-api";

/**
 * The data source for the app, chosen by environment variables:
 *   DATA_SOURCE=mock (default) -> built-in fake data
 *   DATA_SOURCE=api            -> the .NET backend at API_URL
 * Server-side only: these variables are read when the app runs, not baked
 * into the browser code, so one build works in every environment.
 */
export function getApi(
  env: Record<string, string | undefined> = process.env,
): Api {
  const source = env.DATA_SOURCE ?? "mock";

  if (source === "mock") {
    // MOCK_DELAY_MS=1500 makes fake data slow, so loading states show.
    return createMockApi({ delayMs: Number(env.MOCK_DELAY_MS) || 0 });
  }

  if (source === "api") {
    if (!env.API_URL) {
      throw new Error(
        "DATA_SOURCE=api needs API_URL, e.g. http://localhost:5000",
      );
    }
    return createHttpApi({ baseUrl: env.API_URL });
  }

  throw new Error(`Unknown DATA_SOURCE "${source}". Use "mock" or "api".`);
}
