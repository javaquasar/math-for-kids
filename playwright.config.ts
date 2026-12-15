import { defineConfig } from "@playwright/test";
import { base, previewPort } from "./site.mjs";

const baseURL = "http://127.0.0.1:" + previewPort + base;

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: true,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL, browserName: "chromium", trace: "retain-on-failure" },
  webServer: { command: "node scripts/preview.mjs", url: baseURL, reuseExistingServer: false },
});
