import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;
/** Mock devices for test runs live here, never in web/.data. */
export const E2E_DATA_DIR = join(tmpdir(), "elpris-e2e-data");

export default defineConfig({
  testDir: "./e2e",
  // Tests share one device file, so run them one at a time.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI), // a stray test.only fails CI
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure", // a step-by-step recording when a test fails
  },
  projects: [
    {
      name: "chromium",
      testIgnore: /mobile\.spec\.ts/,
      // Locally: your installed Google Chrome (no 150 MB download).
      // In CI: Playwright's own Chromium (`npx playwright install chromium`).
      use: {
        ...devices["Desktop Chrome"],
        channel: process.env.CI ? undefined : "chrome",
      },
    },
    {
      name: "mobile",
      use: {
        ...devices["Pixel 7"],
        channel: process.env.CI ? undefined : "chrome",
      },
      testMatch: /mobile\.spec\.ts/,
    },
  ],
  webServer: {
    // A production build, like real users get. Its own port, so it never
    // reuses your `npm run dev` server (and your real devices).
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      // Set here so nothing in .env.local can change what the tests see.
      DATA_SOURCE: "mock",
      MOCK_DELAY_MS: "0",
      MOCK_DATA_DIR: E2E_DATA_DIR,
    },
  },
});
