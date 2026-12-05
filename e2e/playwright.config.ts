import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  timeout: 90_000,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  globalSetup: undefined,
  use: {
    baseURL: 'http://localhost:5173',
    channel: 'chrome',
  },
  webServer: {
    // start.mjs resets the e2e database, then boots backend + frontend together.
    command: 'node e2e/start.mjs',
    url: 'http://localhost:5173',
    timeout: 120_000,
    reuseExistingServer: false,
    cwd: '..',
  },
});

