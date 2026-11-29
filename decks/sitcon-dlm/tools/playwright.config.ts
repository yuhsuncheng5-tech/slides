import { defineConfig } from '@playwright/test';

// Optional local check using the user's installed Windows Chrome and running Vite server.
export default defineConfig({
  testDir: '../../../tests/browser',
  testMatch: 'sitcon-dlm.spec.ts',
  workers: 1,
  use: {
    baseURL: (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.SITCON_PREVIEW_URL ?? 'http://localhost:5281',
    viewport: {width:1920,height:1080},
    reducedMotion: 'reduce',
    launchOptions: {executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'},
  },
});
