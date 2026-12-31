import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const MOCK_API_PORT = 5199;

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: `node e2e/mock-api.mjs`,
      url: `http://127.0.0.1:${MOCK_API_PORT}/api/v1/products`,
      reuseExistingServer: true,
      env: { MOCK_API_PORT: String(MOCK_API_PORT) },
    },
    {
      // NEXT_PUBLIC_* values are inlined at build time, so build against the
      // mock API, then serve the production build.
      command: `npm run build && npm run start -- --port ${PORT}`,
      url: `http://127.0.0.1:${PORT}`,
      reuseExistingServer: false,
      timeout: 420_000,
      env: {
        NEXT_PUBLIC_API_URL: `http://127.0.0.1:${MOCK_API_PORT}/api/v1`,
        NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${PORT}`,
      },
    },
  ],
});
