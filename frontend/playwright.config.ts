import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://localhost:5173",
    trace: "retain-on-failure-and-retries",
  },
  reporter: [["html", {
    title: "Production Smoke Tests",
  }]],
  retries: 2,
  webServer: [
    {
      command: "npx tsx src/index.ts",
      cwd: "../backend",
      port: 3001,
      reuseExistingServer: true,
    },
    {
      command: "npm run dev",
      port: 5173,
      reuseExistingServer: true,
    },
  ],
});
