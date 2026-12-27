import { describe, expect, test } from "vitest";
import { getApi } from "./index";

describe("getApi", () => {
  test("uses fake data when DATA_SOURCE is not set", async () => {
    const api = getApi({});
    expect((await api.getGridCompanies()).length).toBeGreaterThan(0);
  });

  test("DATA_SOURCE=api needs an API_URL", () => {
    expect(() => getApi({ DATA_SOURCE: "api" })).toThrow(/API_URL/);
    expect(() =>
      getApi({ DATA_SOURCE: "api", API_URL: "http://localhost:5000" }),
    ).not.toThrow();
  });

  test("rejects unknown data sources", () => {
    expect(() => getApi({ DATA_SOURCE: "fake" })).toThrow(
      /Unknown DATA_SOURCE/,
    );
  });
});
