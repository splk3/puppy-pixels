import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // WebKit's headless windows can throttle animation when another window is active.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    [process.env.CI ? 'github' : 'list'],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:4173/puppy-pixels/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    ...(['chromium', 'webkit'] as const).map((browserName) => ({
      name: `${browserName}-desktop`,
      testMatch: 'desktop.spec.ts',
      use: { browserName, viewport: { width: 1280, height: 800 } },
    })),
    ...(['chromium', 'webkit'] as const).map((browserName) => ({
      name: `${browserName}-mobile`,
      testMatch: 'mobile.spec.ts',
      use: {
        browserName,
        viewport: { width: 360, height: 640 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    })),
  ],
  webServer: {
    command: 'node e2e/serve.mjs',
    url: 'http://127.0.0.1:4173/puppy-pixels/',
    reuseExistingServer: false,
    timeout: 10_000,
  },
});
