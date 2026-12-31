import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  timeout: 90000,
  use: {
    baseURL: "http://127.0.0.1:3100",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  webServer: {
    command: "npm start -- -H 127.0.0.1 -p 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: !process.env.CI,
    env: { INQUIRY_ORIGIN: "http://127.0.0.1:3100", RESEND_API_KEY: "" },
  },
});
