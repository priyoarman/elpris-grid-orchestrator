import { z } from "zod";

/*
 * The app's data shapes.
 * Each one is a Zod schema (checks data at runtime, e.g. from the API or the
 * browser) plus a TypeScript type made from it, so the two never disagree.
 *
 * Units: prices are DKK per kWh, excluding VAT. Instants are UTC.
 */

/** A UTC timestamp from the API, e.g. "2026-12-26T13:15:00Z", turned into a Date. */
const instant = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value));

/** Prices come in 15-minute slots, so slots start at :00, :15, :30 or :45. */
const slotStart = instant.refine(
  (date) => date.getTime() % (15 * 60 * 1000) === 0,
  "Must start on a 15-minute boundary",
);

/** A Copenhagen calendar day, e.g. "2026-12-26". */
const dateKey = z.iso.date();

/** A Copenhagen wall-clock time, e.g. "07:00". */
const clockTime = z.iso.time({ precision: -1 });

// z.number() already rejects NaN and Infinity in Zod 4.
const dkkPerKwh = z.number();

// ---------- Zone ----------

/** Denmark's two price zones: DK1 = west of the Great Belt, DK2 = east. */
export const zoneSchema = z.enum(["DK1", "DK2"]);
export type Zone = z.infer<typeof zoneSchema>;

export const ZONE_LABELS: Record<Zone, string> = {
  DK1: "West Denmark (Jutland, Funen)",
  DK2: "East Denmark (Zealand, Copenhagen)",
};

// ---------- PricePoint ----------

/** The spot price for one 15-minute slot in one zone. */
export const pricePointSchema = z.object({
  zone: zoneSchema,
  start: slotStart,
  spotDkkPerKwh: dkkPerKwh, // can be negative
});
export type PricePoint = z.infer<typeof pricePointSchema>;

// ---------- Grid company, tariff and taxes ----------

/** The company that owns the cables to your home (netselskab). */
export const gridCompanySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  zone: zoneSchema,
});
export type GridCompany = z.infer<typeof gridCompanySchema>;

/** A grid company's tariff: one price per Copenhagen hour of the day (0–23). */
export const tariffSchema = z.object({
  gridCompanyId: z.string().min(1),
  validFrom: dateKey,
  hourlyDkkPerKwh: z.array(dkkPerKwh.nonnegative()).length(24),
});
export type Tariff = z.infer<typeof tariffSchema>;

/** Charges that are the same for everyone, plus the VAT rate. */
export const taxesSchema = z.object({
  validFrom: dateKey,
  electricityTaxDkkPerKwh: dkkPerKwh.nonnegative(), // elafgift
  transmissionTariffDkkPerKwh: dkkPerKwh.nonnegative(), // Energinet nettarif
  systemTariffDkkPerKwh: dkkPerKwh.nonnegative(), // Energinet systemtarif
  vatRate: z.number().min(0).max(1), // 0.25 = 25 %
});
export type Taxes = z.infer<typeof taxesSchema>;

// ---------- Device ----------

export const deviceKindSchema = z.enum(["ev", "heat_pump", "battery", "other"]);
export type DeviceKind = z.infer<typeof deviceKindSchema>;

export const DEVICE_KIND_LABELS: Record<DeviceKind, string> = {
  ev: "Electric car",
  heat_pump: "Heat pump",
  battery: "Home battery",
  other: "Other",
};

/**
 * Minutes from "from" to "until", going past midnight if needed:
 * 22:00–07:00 is 540. The same time twice means all day (1440).
 */
export function windowMinutes(from: string, until: string): number {
  const toMinutes = (t: string) =>
    Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const length = (toMinutes(until) - toMinutes(from) + 1440) % 1440;
  return length === 0 ? 1440 : length;
}

// The fields, without the rule that compares them. (Zod can't .omit() or
// .extend() a schema that already has a rule, so the rule is added below.)
const deviceFields = z.object({
  name: z.string().trim().min(1, "Give it a name").max(50),
  kind: deviceKindSchema,
  powerKw: z
    .number("Enter the power in kW")
    .positive("Must be more than 0")
    .max(50, "50 kW at most"),
  /** How long it needs to run, in whole 15-minute slots. */
  runMinutes: z
    .number("Enter how long it runs")
    .int()
    .positive("Must be more than 0")
    .multipleOf(15, "Must be a multiple of 15 minutes"),
  /** It may run between these Copenhagen times; "until" can be the next morning. */
  window: z.object({ from: clockTime, until: clockTime }),
});

/** The run has to fit inside the allowed window. */
function runFitsWindow(
  device: z.infer<typeof deviceFields>,
  ctx: z.RefinementCtx,
) {
  if (
    device.runMinutes > windowMinutes(device.window.from, device.window.until)
  ) {
    ctx.addIssue({
      code: "custom",
      message: "The run time is longer than the allowed window",
      path: ["runMinutes"],
    });
  }
}

/** A device as typed into the form, before it has an id. */
export const newDeviceSchema = deviceFields.superRefine(runFitsWindow);
export type NewDevice = z.infer<typeof newDeviceSchema>;

/** Something that uses power and can be moved to cheaper times. */
export const deviceSchema = deviceFields
  .extend({ id: z.string().min(1) })
  .superRefine(runFitsWindow);
export type Device = z.infer<typeof deviceSchema>;

// ---------- Schedule ----------

/** One stretch of time when a device runs. A device can have several. */
export const scheduledRunSchema = z
  .object({
    deviceId: z.string().min(1),
    start: slotStart,
    end: slotStart,
    estimatedCostDkk: z.number(),
    /** What the same run would cost if started as soon as its window opens. */
    baselineCostDkk: z.number(),
  })
  .refine((run) => run.end > run.start, {
    message: "End must be after start",
    path: ["end"],
  });
export type ScheduledRun = z.infer<typeof scheduledRunSchema>;

/** Why a device has no run in the plan. */
export const unplannedReasonSchema = z.enum([
  "waiting-for-prices", // its window needs prices that aren't published yet
  "does-not-fit", // no stretch in its window is long enough
]);
export type UnplannedReason = z.infer<typeof unplannedReasonSchema>;

/** The plan for the windows that start on one Copenhagen day. */
export const scheduleSchema = z.object({
  date: dateKey,
  zone: zoneSchema,
  runs: z.array(scheduledRunSchema),
  unplanned: z.array(
    z.object({ deviceId: z.string().min(1), reason: unplannedReasonSchema }),
  ),
});
export type Schedule = z.infer<typeof scheduleSchema>;
