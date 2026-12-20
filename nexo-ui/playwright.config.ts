import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './testes-e2e',
  fullyParallel: true,
  reporter: 'list',
  globalSetup: './testes-e2e/iniciar-servidor.ts',
  use: {
    baseURL: 'http://localhost:4317',
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
});
