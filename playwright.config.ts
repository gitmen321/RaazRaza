import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  use: { channel: "chrome", baseURL: "http://127.0.0.1:4173" },
  webServer: {
    command: "npm run preview -- --strictPort",
    url: "http://127.0.0.1:4173",
  },
});
