import { expect, test } from "@playwright/test";

/*
 * Smoke tests: the main journeys, in a real browser, against a real
 * production build with fake data. They must pass at any time of day.
 */

test("the dashboard shows the price right now and can switch to spot", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Dashboard" }),
  ).toBeVisible();

  const card = page.getByRole("region", { name: "Total price right now" });
  await expect(card).toContainText("kr./kWh");
  await expect(card.getByRole("term")).toContainText(["Spot price", "Total"]);

  await page.getByRole("link", { name: "Spot price" }).click();
  await expect(page).toHaveURL(/\?price=spot$/);
  await expect(
    page.getByRole("region", { name: "Spot price right now" }),
  ).toBeVisible();
});

test("every page in the menu opens", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Main" });
  for (const name of [
    "Prices",
    "Devices",
    "Schedule",
    "Settings",
    "Dashboard",
  ]) {
    await menu.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(menu.getByRole("link", { name })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }
});

test("settings are saved and used by the dashboard", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("radio", { name: /DK1/ }).check();
  await page.getByRole("combobox", { name: "Grid company" }).selectOption("n1");
  await page.getByRole("checkbox", { name: /VAT/ }).uncheck();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved.");

  await page.goto("/");
  const card = page.getByRole("region", { name: "Total price right now" });
  await expect(card).toContainText("DK1 West Denmark");
  await expect(card).toContainText("excl. VAT");
  await expect(card).toContainText("Grid tariff (N1)");
});

test("the device form explains what's wrong", async ({ page }) => {
  await page.goto("/devices/new");
  await page.getByRole("button", { name: "Add device" }).click();
  await expect(page.getByText("Give it a name")).toBeVisible();
  await expect(page.getByText("Enter the power in kW")).toBeVisible();
});

test("add a device, see it on the schedule, then delete it", async ({
  page,
}) => {
  await page.goto("/devices");
  await expect(page.getByText("No devices yet")).toBeVisible();

  await page.getByRole("link", { name: "Add device" }).click();
  await page.getByLabel("Name").fill("Car");
  await page.getByLabel("Type").selectOption("ev");
  await page.getByLabel("Power (kW)").fill("11");
  await page.getByLabel("Run time (hours)").fill("3");
  await page.getByLabel("From").fill("22:00");
  await page.getByLabel("Until").fill("07:00");
  await page.getByRole("button", { name: "Add device" }).click();

  await expect(page).toHaveURL(/\/devices$/);
  await expect(page.getByText("Electric car · 11 kW · runs 3 h")).toBeVisible();

  // Before 13.00 the car waits for tomorrow's prices; after, it has a run.
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Schedule" })
    .click();
  await expect(
    page.getByText(/^(Runs|Ran|Running now|Waiting for tomorrow's prices)/),
  ).toBeVisible();

  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Devices" })
    .click();
  page.once("dialog", (dialog) => dialog.accept()); // "Delete Car?"
  await page.getByRole("button", { name: "Delete Car" }).click();
  await expect(page.getByText("No devices yet")).toBeVisible();
});

test("price history goes back a day", async ({ page }) => {
  await page.goto("/prices");
  const field = page.getByLabel("Date");
  const today = await field.inputValue();

  await page.getByRole("link", { name: /Previous day/ }).click();
  await expect(page).toHaveURL(/date=\d{4}-\d{2}-\d{2}/);
  await expect(field).not.toHaveValue(today);
  await expect(page.getByText("Average")).toBeVisible();
});

test("an unknown address shows the 404 page", async ({ page }) => {
  const response = await page.goto("/nope");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByText("There's nothing at this address."),
  ).toBeVisible();
});
