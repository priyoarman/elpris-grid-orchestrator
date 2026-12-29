import { describe, expect, test } from "vitest";
import type { GridCompany } from "@/lib/domain";
import { validateSettingsForm } from "./validate";

const companies: GridCompany[] = [
  { id: "n1", name: "N1", zone: "DK1" },
  { id: "radius", name: "Radius Elnet", zone: "DK2" },
];

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

describe("validateSettingsForm", () => {
  test("accepts a company in the chosen zone", () => {
    const result = validateSettingsForm(
      form({ zone: "DK1", gridCompanyId: "n1", includeVat: "on" }),
      companies,
    );
    expect(result).toEqual({
      ok: true,
      settings: { zone: "DK1", gridCompanyId: "n1", includeVat: true },
    });
  });

  test("an unticked VAT box means no VAT", () => {
    const result = validateSettingsForm(
      form({ zone: "DK2", gridCompanyId: "radius" }),
      companies,
    );
    expect(result.ok && result.settings.includeVat).toBe(false);
  });

  test("rejects a company from the other zone", () => {
    const result = validateSettingsForm(
      form({ zone: "DK1", gridCompanyId: "radius" }),
      companies,
    );
    expect(result).toEqual({
      ok: false,
      message:
        "Radius Elnet is not in DK1. Choose a grid company in your zone.",
    });
  });

  test("rejects unknown zones and companies", () => {
    expect(
      validateSettingsForm(
        form({ zone: "SE4", gridCompanyId: "n1" }),
        companies,
      ).ok,
    ).toBe(false);
    expect(
      validateSettingsForm(form({ zone: "DK1", gridCompanyId: "x" }), companies)
        .ok,
    ).toBe(false);
  });
});
