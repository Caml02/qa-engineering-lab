import { test as base, type Page } from "@playwright/test";

/** Where the dashboard downloads Live Monitor results from. */
export const MONITOR_DATA = "**/monitors/latest.json";
/** Test Theater files on the data branch: index.json and runs/<id>/... */
export const THEATER_DATA = "**/theater/**";
/** CI evidence on the data branch: ci/index.json. */
export const CI_DATA = "**/ci/index.json";
/** The Run it yourself function and Cloudflare Turnstile's script. */
export const RUNNER = "https://qa-lab-runner.vercel.app/api/run";
export const TURNSTILE = "https://challenges.cloudflare.com/**";

/**
 * Every test runs without calling outside services. By default the monitor results
 * Test Theater and CI evidence files answer 404 and Run it yourself is switched off, like before the first scheduled run; a test can
 * route them again to serve a fixture (later routes take precedence).
 */
export const test = base.extend<{ isolateNetwork: void; consoleErrors: string[] }>({
  isolateNetwork: [
    async ({ page }, use) => {
      await page.route(MONITOR_DATA, (route) => route.fulfill({ status: 404, body: "Not found" }));
      await page.route(THEATER_DATA, (route) => route.fulfill({ status: 404, body: "Not found" }));
      await page.route(CI_DATA, (route) => route.fulfill({ status: 404, body: "Not found" }));
      // Run it yourself answers "not switched on", and Turnstile never loads from the real service.
      await page.route(RUNNER, (route) =>
        route.fulfill({ contentType: "application/json", body: '{"configured":false}' }),
      );
      await page.route(TURNSTILE, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],

  /**
   * Console errors and uncaught exceptions from the page, in order. Every test gets them attached to
   * its report as "console-errors"; a test that asserts on them uses this fixture.
   */
  consoleErrors: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(`Uncaught: ${error.message}`));
      await use(errors);
      if (errors.length > 0) {
        await testInfo.attach("console-errors", { body: errors.join("\n"), contentType: "text/plain" });
      }
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";

/**
 * Waits until entrance animations (fades, slides) have finished, so checks such as color
 * contrast measure the page as people see it, not a half-faded frame. Endless animations
 * like loading pulses are ignored.
 */
export async function animationsSettled(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
      .every((a) => a.playState === "finished" || a.playState === "idle"),
  );
}
