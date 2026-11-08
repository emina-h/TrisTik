import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:4173/tristik/",
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
    {
      name: "firefox",
      use: { browserName: "firefox" },
    },
    {
      name: "webkit",
      use: { browserName: "webkit" },
    },
  ],
  webServer: {
    command:
      "./node_modules/.bin/vite --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173/tristik/",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
