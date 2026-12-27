import { cookies } from "next/headers";
import {
  parseSettings,
  serializeSettings,
  SETTINGS_COOKIE,
  type Settings,
} from "./settings";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Read the settings in a Server Component. */
export async function getSettings(): Promise<Settings> {
  const store = await cookies();
  return parseSettings(store.get(SETTINGS_COOKIE)?.value);
}

/**
 * Save the settings. Only works inside a Server Function (Server Action) or
 * Route Handler; Next.js can't set cookies while rendering a page.
 */
export async function saveSettings(settings: Settings): Promise<void> {
  const store = await cookies();
  store.set(SETTINGS_COOKIE, serializeSettings(settings), {
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
    sameSite: "lax",
    httpOnly: true, // browser scripts can't read or change it
    secure: process.env.NODE_ENV === "production", // HTTPS only when deployed
  });
}
