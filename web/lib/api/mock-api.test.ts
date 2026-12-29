import { describe, expect, test } from "vitest";
import { createMockApi } from "./mock-api";

/** A mock API whose clock is frozen at the given UTC time. */
const at = (iso: string) => createMockApi({ now: () => new Date(iso) });

describe("getSpotPrices", () => {
  test("returns today's prices as real Dates", async () => {
    const prices = await at("2026-12-27T09:00:00Z").getSpotPrices(
      "DK1",
      "2026-12-27",
    );
    expect(prices).toHaveLength(96);
    expect(prices[0].start).toBeInstanceOf(Date);
  });

  test("tomorrow is empty before 13.00 Copenhagen time", async () => {
    // 11:59 UTC = 12.59 in Copenhagen (winter).
    const api = at("2026-12-27T11:59:00Z");
    expect(await api.getSpotPrices("DK1", "2026-12-28")).toEqual([]);
  });

  test("tomorrow is available from 13.00 Copenhagen time", async () => {
    const api = at("2026-12-27T12:00:00Z");
    expect(await api.getSpotPrices("DK1", "2026-12-28")).toHaveLength(96);
  });

  test("the day after tomorrow is never available", async () => {
    const api = at("2026-12-27T20:00:00Z");
    expect(await api.getSpotPrices("DK1", "2026-12-29")).toEqual([]);
  });

  test("past days are always available", async () => {
    const api = at("2026-12-27T09:00:00Z");
    expect(await api.getSpotPrices("DK2", "2026-06-01")).toHaveLength(96);
  });
});

describe("tariffs and taxes", () => {
  const api = at("2026-12-27T09:00:00Z");

  test("lists grid companies", async () => {
    expect((await api.getGridCompanies()).length).toBeGreaterThan(0);
  });

  test("finds the tariff and taxes for a day", async () => {
    expect((await api.getTariff("radius", "2026-12-27"))?.validFrom).toBe(
      "2026-10-01",
    );
    expect((await api.getTaxes("2026-12-27"))?.vatRate).toBe(0.25);
  });

  test("returns undefined when there is nothing", async () => {
    expect(await api.getTariff("nope", "2026-12-27")).toBeUndefined();
    expect(await api.getTaxes("2020-01-01")).toBeUndefined();
  });
});

describe("devices", () => {
  test("are saved to the device file", async () => {
    const { mkdtemp, rm } = await import("node:fs/promises");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const dir = await mkdtemp(join(tmpdir(), "mock-api-"));
    const api = createMockApi({ deviceFile: join(dir, "devices.json") });

    const created = await api.createDevice({
      name: "Heat pump",
      kind: "heat_pump",
      powerKw: 3,
      runMinutes: 60,
      window: { from: "00:00", until: "00:00" },
    });
    expect(await api.getDevices()).toEqual([created]);
    expect(await api.deleteDevice(created.id)).toBe(true);
    expect(await api.getDevices()).toEqual([]);

    await rm(dir, { recursive: true, force: true });
  });
});
