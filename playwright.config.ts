import { defineConfig, devices } from '@playwright/test';
import { withBase } from './src/i18n/routes';
import { resolveBuildEnv } from './src/lib/build-env';

const buildEnv = resolveBuildEnv();
const previewHealthUrl = `http://localhost:4321${withBase('/es/', buildEnv.basePath)}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm preview --port 4321',
    url: previewHealthUrl,
    reuseExistingServer: !process.env.CI,
  },
});
