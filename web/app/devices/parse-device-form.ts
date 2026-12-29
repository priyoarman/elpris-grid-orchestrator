import { z } from "zod";
import { newDeviceSchema, type NewDevice } from "@/lib/domain";

/** What the user typed, kept as text so the form can show it again. */
export type DeviceFormValues = {
  name: string;
  kind: string;
  powerKw: string;
  runHours: string;
  from: string;
  until: string;
};

export type DeviceFormResult =
  | { ok: true; device: NewDevice }
  | {
      ok: false;
      values: DeviceFormValues;
      errors: Partial<Record<keyof DeviceFormValues, string>>;
    };

/** Schema error paths -> form field names. */
const FIELD: Record<string, keyof DeviceFormValues> = {
  name: "name",
  kind: "kind",
  powerKw: "powerKw",
  runMinutes: "runHours",
  "window.from": "from",
  "window.until": "until",
};

/**
 * FormData -> a checked device. Form fields are always text, so numbers are
 * converted here; an empty box becomes NaN, which the schema rejects.
 */
export function parseDeviceForm(form: FormData): DeviceFormResult {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const values: DeviceFormValues = {
    name: text("name"),
    kind: text("kind"),
    powerKw: text("powerKw"),
    runHours: text("runHours"),
    from: text("from"),
    until: text("until"),
  };
  const toNumber = (value: string) => (value === "" ? NaN : Number(value));

  const result = newDeviceSchema.safeParse({
    name: values.name,
    kind: values.kind,
    powerKw: toNumber(values.powerKw),
    runMinutes: Math.round(toNumber(values.runHours) * 60),
    window: { from: values.from, until: values.until },
  });
  if (result.success) return { ok: true, device: result.data };

  // Show the first problem for each field next to that field.
  const errors: Partial<Record<keyof DeviceFormValues, string>> = {};
  for (const issue of result.error.issues) {
    const field = FIELD[issue.path.join(".")];
    if (field && !errors[field]) errors[field] = friendly(issue);
  }
  return { ok: false, values, errors };
}

function friendly(issue: z.core.$ZodIssue): string {
  if (issue.path.join(".").startsWith("window.")) return "Choose a time";
  if (issue.path[0] === "kind") return "Choose a type";
  return issue.message;
}
