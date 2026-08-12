import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright config for this project.
 *
 * No bundled browsers are used — this machine's installed Google Chrome is
 * the default channel (`PW_CHANNEL=msedge` to use Microsoft Edge instead),
 * so no `npx playwright install` download is needed.
 *
 * Screenshot automation lives in `scripts/screenshots.mjs` (plain script,
 * no test runner required). This config supports future e2e tests under
 * `e2e/` with `npx playwright test`.
 */
const channel = process.env.PW_CHANNEL || "chrome";

export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    channel,
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel },
    },
  ],
});
