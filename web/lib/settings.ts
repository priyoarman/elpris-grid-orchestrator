import { z } from "zod";
import { zoneSchema } from "@/lib/domain";

/** The user's choices. Stored in a cookie so the server can read them. */
export type Settings = {
  zone: z.infer<typeof zoneSchema>;
  gridCompanyId: string;
  /** Show consumer prices with 25 % VAT (what you actually pay). */
  includeVat: boolean;
};

/** Used for first-time visitors and for any setting that can't be read. */
export const DEFAULT_SETTINGS: Settings = {
  zone: "DK2",
  gridCompanyId: "radius",
  includeVat: true,
};

export const SETTINGS_COOKIE = "elpris-settings";

/**
 * Each field falls back to its default on its own (.catch), so one broken or
 * missing value, e.g. from an older version of the app, doesn't wipe the rest.
 */
export const settingsSchema = z.object({
  zone: zoneSchema.catch(DEFAULT_SETTINGS.zone),
  gridCompanyId: z.string().min(1).catch(DEFAULT_SETTINGS.gridCompanyId),
  includeVat: z.boolean().catch(DEFAULT_SETTINGS.includeVat),
});

/** Cookie text -> Settings. Never throws: bad input gives the defaults. */
export function parseSettings(cookieValue: string | undefined): Settings {
  if (!cookieValue) return DEFAULT_SETTINGS;
  try {
    const result = settingsSchema.safeParse(JSON.parse(cookieValue));
    return result.success ? result.data : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS; // not valid JSON
  }
}

/** Settings -> cookie text. */
export function serializeSettings(settings: Settings): string {
  return JSON.stringify(settingsSchema.parse(settings));
}
