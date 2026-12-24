import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e', timeout: 240_000, workers: 1,
  use: { baseURL: 'http://127.0.0.1:4173', viewport: { width: 390, height: 763 }, deviceScaleFactor: 2, hasTouch: true, launchOptions: { executablePath: process.env.CHROME } },
  webServer: { command: 'npx vite preview', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
});
