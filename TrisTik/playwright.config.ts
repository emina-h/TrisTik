import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  use: {
    baseURL: 'http://127.0.0.1:4173/tristik/',
    browserName: 'chromium',
  },
  webServer: {
    command: './node_modules/.bin/vite --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/tristik/',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});