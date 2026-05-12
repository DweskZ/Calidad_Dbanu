import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  timeout: 600_000,
  expect: { timeout: 25_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "https://dbanu.uleam.edu.ec",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "off",
    ignoreHTTPSErrors: true,
    navigationTimeout: 120_000,
    actionTimeout: 25_000,
    viewport: { width: 1360, height: 900 },
  },
  projects: [{ name: "chromium" }],
});
