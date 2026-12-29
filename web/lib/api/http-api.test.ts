import { describe, expect, test, vi } from "vitest";
import { ApiError, createHttpApi } from "./http-api";

/** A fake fetch that always answers with this status and JSON body. */
function fakeFetch(status: number, body: unknown) {
  return vi.fn<typeof fetch>(async () => Response.json(body, { status }));
}

const BASE = "http://api.test";

describe("createHttpApi", () => {
  test("asks for prices with zone and date, and turns times into Dates", async () => {
    const fetch = fakeFetch(200, [
      { zone: "DK1", start: "2026-12-27T13:15:00Z", spotDkkPerKwh: 0.9 },
    ]);
    const api = createHttpApi({ baseUrl: BASE, fetch });

    const prices = await api.getSpotPrices("DK1", "2026-12-27");

    const url = fetch.mock.calls[0][0];
    expect(url.toString()).toBe(`${BASE}/prices?zone=DK1&date=2026-12-27`);
    expect(prices[0].start).toEqual(new Date("2026-12-27T13:15:00Z"));
  });

  test("404 means 'nothing there'", async () => {
    const api = createHttpApi({ baseUrl: BASE, fetch: fakeFetch(404, {}) });
    expect(await api.getTariff("radius", "2026-12-27")).toBeUndefined();
    expect(await api.getSpotPrices("DK1", "2026-12-27")).toEqual([]);
  });

  test("server errors throw an ApiError with the status", async () => {
    const api = createHttpApi({ baseUrl: BASE, fetch: fakeFetch(500, {}) });
    await expect(api.getTaxes("2026-12-27")).rejects.toThrow(ApiError);
    await expect(api.getTaxes("2026-12-27")).rejects.toMatchObject({
      status: 500,
    });
  });

  test("throws if the server sends data with the wrong shape", async () => {
    const api = createHttpApi({
      baseUrl: BASE,
      fetch: fakeFetch(200, [{ zone: "DK1", start: "not a date" }]),
    });
    await expect(api.getSpotPrices("DK1", "2026-12-27")).rejects.toThrow();
  });
});

describe("devices", () => {
  const car = {
    name: "Car",
    kind: "ev" as const,
    powerKw: 11,
    runMinutes: 180,
    window: { from: "22:00", until: "07:00" },
  };

  test("create sends the device as JSON and returns the saved one", async () => {
    const fetch = fakeFetch(201, { ...car, id: "abc" });
    const api = createHttpApi({ baseUrl: BASE, fetch });

    const created = await api.createDevice(car);

    const [url, init] = fetch.mock.calls[0];
    expect(String(url)).toBe(`${BASE}/devices`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual(car);
    expect(created.id).toBe("abc");
  });

  test("update and delete use the device's own address", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(
      async () => new Response(null, { status: 204 }),
    );
    const api = createHttpApi({ baseUrl: BASE, fetch });

    expect(await api.deleteDevice("a b")).toBe(true);
    const [url, init] = fetch.mock.calls[0];
    expect(String(url)).toBe(`${BASE}/devices/a%20b`);
    expect(init?.method).toBe("DELETE");
  });

  test("404 means the device doesn't exist", async () => {
    const api = createHttpApi({ baseUrl: BASE, fetch: fakeFetch(404, {}) });
    expect(await api.updateDevice({ ...car, id: "x" })).toBeUndefined();
    expect(await api.deleteDevice("x")).toBe(false);
  });
});

test("getSchedule asks for zone, grid company and date", async () => {
  const fetch = fakeFetch(200, {
    date: "2026-12-29",
    zone: "DK1",
    runs: [
      {
        deviceId: "car",
        start: "2026-12-30T01:00:00Z",
        end: "2026-12-30T04:00:00Z",
        estimatedCostDkk: 30,
        baselineCostDkk: 45,
      },
    ],
    unplanned: [],
  });
  const api = createHttpApi({ baseUrl: BASE, fetch });

  const schedule = await api.getSchedule("DK1", "n1", "2026-12-29");

  expect(String(fetch.mock.calls[0][0])).toBe(
    `${BASE}/schedule?zone=DK1&gridCompanyId=n1&date=2026-12-29`,
  );
  expect(schedule.runs[0].start).toEqual(new Date("2026-12-30T01:00:00Z"));
});
