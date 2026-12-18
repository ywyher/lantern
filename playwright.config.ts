import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: process.env.APP_URL || "http://localhost:3000",
    channel: process.env.CHROME_CHANNEL,
  },
});
