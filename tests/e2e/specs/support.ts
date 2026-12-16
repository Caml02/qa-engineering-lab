import { test as base } from "@playwright/test";

/** Where the dashboard downloads Live Monitor results from. */
export const MONITOR_DATA = "**/monitors/latest.json";

/**
 * Every test runs without calling outside services. By default the monitor results
 * file answers 404, like before the first scheduled run; a test can route it again
 * to serve a fixture (later routes take precedence).
 */
export const test = base.extend<{ isolateNetwork: void }>({
  isolateNetwork: [
    async ({ page }, use) => {
      await page.route(MONITOR_DATA, (route) => route.fulfill({ status: 404, body: "Not found" }));
      await use();
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
