import { describe, expect, test } from "vitest";
import { gridCompanySchema, tariffSchema, taxesSchema } from "@/lib/domain";
import {
  MOCK_GRID_COMPANIES,
  MOCK_TARIFFS,
  MOCK_TAXES,
  mockTariff,
  mockTaxes,
} from "./tariffs";

describe("mock data", () => {
  test("everything passes the schemas", () => {
    for (const company of MOCK_GRID_COMPANIES) {
      expect(gridCompanySchema.safeParse(company).success).toBe(true);
    }
    for (const tariff of MOCK_TARIFFS) {
      expect(tariffSchema.safeParse(tariff).success).toBe(true);
    }
    for (const taxes of MOCK_TAXES) {
      expect(taxesSchema.safeParse(taxes).success).toBe(true);
    }
  });

  test("both zones have grid companies", () => {
    const zones = new Set(MOCK_GRID_COMPANIES.map((c) => c.zone));
    expect(zones).toEqual(new Set(["DK1", "DK2"]));
  });

  test("every tariff belongs to a known grid company", () => {
    const ids = MOCK_GRID_COMPANIES.map((c) => c.id);
    for (const tariff of MOCK_TARIFFS) {
      expect(ids).toContain(tariff.gridCompanyId);
    }
  });

  test("17–21 is the most expensive time and 00–06 the cheapest", () => {
    for (const { hourlyDkkPerKwh: hours } of MOCK_TARIFFS) {
      const peak = hours.slice(17, 21);
      const rest = [...hours.slice(0, 17), ...hours.slice(21)];
      expect(Math.min(...peak)).toBeGreaterThan(Math.max(...rest));
      expect(Math.max(...hours.slice(0, 6))).toBe(Math.min(...hours));
    }
  });
});

describe("mockTariff", () => {
  test("switches from winter to summer prices on 1 April", () => {
    const winter = mockTariff("radius", "2026-03-31");
    const summer = mockTariff("radius", "2026-04-01");
    expect(winter?.validFrom).toBe("2025-10-01");
    expect(summer?.validFrom).toBe("2026-04-01");
    expect(winter!.hourlyDkkPerKwh[18]).toBeGreaterThan(
      summer!.hourlyDkkPerKwh[18],
    );
  });

  test("uses the newest tariff when several have started", () => {
    expect(mockTariff("n1", "2026-12-27")?.validFrom).toBe("2026-10-01");
  });

  test("returns undefined before the first tariff or for unknown companies", () => {
    expect(mockTariff("radius", "2025-09-30")).toBeUndefined();
    expect(mockTariff("nope", "2026-12-27")).toBeUndefined();
  });
});

describe("mockTaxes", () => {
  test("picks the taxes for the year", () => {
    expect(mockTaxes("2025-12-31")?.validFrom).toBe("2025-01-01");
    expect(mockTaxes("2026-01-01")?.validFrom).toBe("2026-01-01");
    expect(mockTaxes("2024-12-31")).toBeUndefined();
  });
});
