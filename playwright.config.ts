import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: {
    // PRIVATE_OBJECT_STORAGE_BACKEND is set explicitly: the harness runs a production-mode
    // server where unset storage configuration fails closed by design (PR #146 control).
    // Explicit local backend selection is the correct harness posture — the control requires
    // configuration to be deliberate, and e2e has no S3 surface. Local devs running their own
    // server (reuseExistingServer) configure their own environment as before.
    command: 'env -u DATABASE_URL_SYSTEM -u MIGRATION_DATABASE_URL PRIVATE_OBJECT_STORAGE_BACKEND=local_private_development npm run start -- --hostname 127.0.0.1 --port 3100',
    url: 'http://127.0.0.1:3100/login',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  }
});
