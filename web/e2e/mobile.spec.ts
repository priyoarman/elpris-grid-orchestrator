import { expect, test } from "@playwright/test";

/* Runs on a phone-sized screen (the "mobile" project in playwright.config.ts). */

test("on a phone, the whole menu fits and nothing scrolls sideways", async ({
  page,
}) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Main" });
  for (const name of [
    "Dashboard",
    "Prices",
    "Devices",
    "Schedule",
    "Settings",
  ]) {
    await expect(menu.getByRole("link", { name })).toBeInViewport({ ratio: 1 });
  }

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("on a phone, keyboard users can skip the menu", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
});
