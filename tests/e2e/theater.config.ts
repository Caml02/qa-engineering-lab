import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config";

/**
 * Test Theater recording: the Lab Shop suite in desktop Chromium with video, trace and
 * screenshots kept for every test, passed or not. The JSON report and the files go to
 * theater-results/, and @qa-lab/theater publishes them to the data branch.
 */
export default defineConfig({
  ...base,
  testMatch: ["shop.spec.ts"],
  outputDir: "theater-results/artifacts",
  retries: 1,
  workers: 1,
  reporter: [["list"], ["json", { outputFile: "theater-results/results.json" }]],
  use: {
    ...base.use,
    // Slowed down so a person can follow each click in the recording.
    launchOptions: { slowMo: 250 },
    video: { mode: "on", size: { width: 1280, height: 720 } },
    trace: "on",
    screenshot: "on",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
