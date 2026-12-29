import { zoneSchema, type GridCompany } from "@/lib/domain";
import type { Settings } from "@/lib/settings";

export type ValidationResult =
  { ok: true; settings: Settings } | { ok: false; message: string };

/**
 * Checks the submitted form. Never trust the browser: the form only offers
 * valid choices, but anyone can send anything to a Server Action.
 */
export function validateSettingsForm(
  form: FormData,
  companies: GridCompany[],
): ValidationResult {
  const zone = zoneSchema.safeParse(form.get("zone"));
  if (!zone.success) {
    return { ok: false, message: "Choose a price zone." };
  }

  const company = companies.find((c) => c.id === form.get("gridCompanyId"));
  if (!company) {
    return { ok: false, message: "Choose a grid company." };
  }
  if (company.zone !== zone.data) {
    return {
      ok: false,
      message: `${company.name} is not in ${zone.data}. Choose a grid company in your zone.`,
    };
  }

  return {
    ok: true,
    settings: {
      zone: zone.data,
      gridCompanyId: company.id,
      // A checked checkbox sends "on"; an unchecked one sends nothing.
      includeVat: form.get("includeVat") === "on",
    },
  };
}
