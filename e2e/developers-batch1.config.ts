import { defineConfig } from "@playwright/test";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Intentionally no dev webServer: start the production build before running this suite.
export default defineConfig({
  testDir: ".",
  testMatch: "developers-batch1.test.ts",
  workers: 1,
  timeout: 45000,
  expect: { timeout: 10000 },
  outputDir: process.env.RACIRA_TEST_OUTPUT ?? join(tmpdir(), "racira-developers-batch1-playwright"),
  reporter: "list",
  use: {
    baseURL: process.env.RACIRA_TEST_BASE_URL ?? "http://127.0.0.1:3219",
    viewport: { width: 375, height: 812 },
    permissions: ["clipboard-read", "clipboard-write"],
    acceptDownloads: true,
    screenshot: "only-on-failure",
  },
});
