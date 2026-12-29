import { describe, expect, test } from "vitest";
import type { PricePoint, Tariff, Taxes } from "@/lib/domain";
import { parsePriceMode, priceBreakdown, pricerFor } from "./total-price";

// Grid tariff = the hour number in øre, so each hour is easy to recognise.
const tariff: Tariff = {
  gridCompanyId: "radius",
  validFrom: "2026-10-01",
  hourlyDkkPerKwh: Array.from({ length: 24 }, (_, hour) => hour / 100),
};
const taxes: Taxes = {
  validFrom: "2026-01-01",
  electricityTaxDkkPerKwh: 0.01,
  transmissionTariffDkkPerKwh: 0.07,
  systemTariffDkkPerKwh: 0.06,
  vatRate: 0.25,
};
const at = (iso: string, spot = 1): PricePoint => ({
  zone: "DK2",
  start: new Date(iso),
  spotDkkPerKwh: spot,
});

describe("priceBreakdown", () => {
  test("adds every part, then VAT on the whole sum", () => {
    // 17:15 UTC = 18.15 in Copenhagen -> grid tariff 0.18
    const b = priceBreakdown(at("2026-12-29T17:15:00Z"), tariff, taxes, true);
    expect(b.gridTariff).toBe(0.18);
    expect(b.energinet).toBeCloseTo(0.13);
    expect(b.vat).toBeCloseTo((1 + 0.18 + 0.01 + 0.13) * 0.25);
    expect(b.total).toBeCloseTo((1 + 0.18 + 0.01 + 0.13) * 1.25);
  });

  test("no VAT when it is switched off", () => {
    const b = priceBreakdown(at("2026-12-29T17:15:00Z"), tariff, taxes, false);
    expect(b.vat).toBe(0);
    expect(b.total).toBeCloseTo(1 + 0.18 + 0.01 + 0.13);
  });

  test("uses the Copenhagen hour, also in summer time", () => {
    // 15:00 UTC = 17.00 in summer (CEST)
    const b = priceBreakdown(at("2026-07-01T15:00:00Z"), tariff, taxes, false);
    expect(b.gridTariff).toBe(0.17);
  });

  test("both 02.00 hours on the autumn clock-change day pay the 02 tariff", () => {
    const first = at("2026-10-25T00:00:00Z"); // 02.00 summer time
    const second = at("2026-10-25T01:00:00Z"); // 02.00 again, winter time
    expect(priceBreakdown(first, tariff, taxes, false).gridTariff).toBe(0.02);
    expect(priceBreakdown(second, tariff, taxes, false).gridTariff).toBe(0.02);
  });

  test("a negative spot price lowers the total", () => {
    const b = priceBreakdown(
      at("2026-07-01T11:00:00Z", -0.2),
      tariff,
      taxes,
      false,
    );
    expect(b.total).toBeCloseTo(-0.2 + 0.13 + 0.01 + 0.13);
  });
});

describe("parsePriceMode", () => {
  test("defaults to total", () => {
    expect(parsePriceMode(undefined)).toBe("total");
    expect(parsePriceMode("nonsense")).toBe("total");
  });

  test("reads spot, also when the parameter appears twice", () => {
    expect(parsePriceMode("spot")).toBe("spot");
    expect(parsePriceMode(["spot", "total"])).toBe("spot");
  });
});

describe("pricerFor", () => {
  const point = at("2026-12-29T17:15:00Z"); // 18.15, spot 1

  test("total adds everything", () => {
    expect(pricerFor("total", true, tariff, taxes)(point)).toBeCloseTo(
      (1 + 0.18 + 0.01 + 0.13) * 1.25,
    );
  });

  test("spot only adds VAT when it is switched on", () => {
    expect(pricerFor("spot", true, tariff, taxes)(point)).toBe(1.25);
    expect(pricerFor("spot", false, tariff, taxes)(point)).toBe(1);
  });

  test("total without a tariff falls back to spot", () => {
    expect(pricerFor("total", false, undefined, taxes)(point)).toBe(1);
  });
});
