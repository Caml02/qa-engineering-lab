import { defineConfig, devices } from "@playwright/test";
import { checkedBaseUrl } from "./approved-pages";

const port = Number(process.env.PORT ?? 4173);
const isCI = !!process.env.CI;
// BASE_URL runs the suite against the deployed site instead of a local build. Only this project's hosts are accepted.
const remote = process.env.BASE_URL ? checkedBaseUrl(process.env.BASE_URL) : undefined;

/**
 * E2E tests run against the static export in web/out, exactly what GitHub Pages serves.
 * Build first with `pnpm build` from the repository root.
 */
export default defineConfig({
  testDir: "./specs",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI
    ? [["list"], ["github"], ["html", { open: "never" }], ["json", { outputFile: "test-results/results.json" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: remote ?? `http://localhost:${port}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: remote
    ? undefined
    : {
        command: `node serve.mjs ../../web/out`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !isCI,
        timeout: 30_000,
      },
});
