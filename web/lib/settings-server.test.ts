import { beforeEach, describe, expect, test, vi } from "vitest";
import { DEFAULT_SETTINGS, SETTINGS_COOKIE } from "./settings";
import { getSettings, saveSettings } from "./settings-server";

// cookies() only works inside a running Next.js app, so we fake a cookie jar.
const jar = vi.hoisted(() => new Map<string, string>());
const set = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      jar.has(name) ? { name, value: jar.get(name)! } : undefined,
    set: (name: string, value: string, options: unknown) => {
      jar.set(name, value);
      set(name, value, options);
    },
  }),
}));

beforeEach(() => {
  jar.clear();
  set.mockClear();
});

describe("settings cookie", () => {
  test("no cookie yet gives the defaults", async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  test("what is saved is read back", async () => {
    const mine = {
      zone: "DK1",
      gridCompanyId: "n1",
      includeVat: false,
    } as const;
    await saveSettings(mine);
    expect(await getSettings()).toEqual(mine);
  });

  test("the cookie lasts a year and is hidden from browser scripts", async () => {
    await saveSettings(DEFAULT_SETTINGS);
    expect(set).toHaveBeenCalledWith(
      SETTINGS_COOKIE,
      expect.any(String),
      expect.objectContaining({
        path: "/",
        maxAge: 31_536_000,
        httpOnly: true,
        sameSite: "lax",
      }),
    );
  });
});
