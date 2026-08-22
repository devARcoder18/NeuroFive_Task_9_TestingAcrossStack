const { defineConfig, devices } = require("@playwright/test");

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/pulseboard_e2e_test";
const BACKEND_PORT = 5050;
const FRONTEND_PORT = 5174;

module.exports = defineConfig({
  testDir: "./tests",
  globalSetup: require.resolve("./globalSetup.js"),
  globalTeardown: require.resolve("./globalTeardown.js"),
  fullyParallel: false,
  retries: 0,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    baseURL: `http://localhost:${FRONTEND_PORT}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node server.js",
      cwd: "../server",
      port: BACKEND_PORT,
      timeout: 30000,
      reuseExistingServer: false,
      env: {
        PORT: String(BACKEND_PORT),
        MONGODB_URI: TEST_MONGODB_URI,
        CLIENT_ORIGIN: `http://localhost:${FRONTEND_PORT}`,
      },
    },
    {
      command: `npx vite --port ${FRONTEND_PORT} --strictPort`,
      cwd: "../client",
      port: FRONTEND_PORT,
      timeout: 30000,
      reuseExistingServer: false,
      env: {
        VITE_API_URL: `http://localhost:${BACKEND_PORT}/api`,
      },
    },
  ],
});
