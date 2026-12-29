"use server";

import { getApi } from "@/lib/api";
import { saveSettings } from "@/lib/settings-server";
import { validateSettingsForm } from "./validate";

export type SaveState =
  | { status: "idle" }
  | { status: "saved" }
  | { status: "error"; message: string };

/** Runs on the server when the settings form is submitted. */
export async function saveSettingsAction(
  _previous: SaveState,
  form: FormData,
): Promise<SaveState> {
  const companies = await getApi().getGridCompanies();
  const result = validateSettingsForm(form, companies);
  if (!result.ok) return { status: "error", message: result.message };

  // Setting the cookie makes Next.js re-render the page with the new values.
  await saveSettings(result.settings);
  return { status: "saved" };
}
