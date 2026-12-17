import { readFileSync } from "node:fs";
import { approvedPages, checkedBaseUrl, isSitePath, viewports } from "../approved-pages";
import { CI_DATA, MONITOR_DATA, THEATER_DATA, expect, test } from "./support";

// Synthetic results, see fixtures/README.md, so the monitors page has cards to lay out.
const fixture = readFileSync(new URL("../fixtures/monitors-snapshot.json", import.meta.url), "utf8");
// And a recorded run, so the overview lays out its metrics and latest run.
const theaterIndex = readFileSync(new URL("../fixtures/theater/index.json", import.meta.url), "utf8");
const theaterRun = readFileSync(new URL("../fixtures/theater/run.json", import.meta.url), "utf8");
// And published CI evidence, so the overview and the test inventory show a last CI run.
const ciIndex = readFileSync(new URL("../fixtures/ci/index.json", import.meta.url), "utf8");

/*
 * Responsive check of the approved pages (approved-pages.json) at phone, tablet and desktop sizes.
 * Sizes are set per test, so this runs in the desktop project only.
 */
for (const approved of approvedPages) {
  for (const viewport of viewports) {
    test(`responsive: ${approved.id} at ${viewport.name} (${viewport.width}×${viewport.height})`, async ({
      page,
      consoleErrors,
    }, testInfo) => {
      test.skip(testInfo.project.name !== "chromium", "Viewports are set per test; runs once, in the desktop project");
      expect(isSitePath(approved.path), `${approved.path} must be a path on this site`).toBe(true);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.route(MONITOR_DATA, (route) => route.fulfill({ contentType: "application/json", body: fixture }));
      await page.route(CI_DATA, (route) => route.fulfill({ contentType: "application/json", body: ciIndex }));
      await page.route(THEATER_DATA, (route) => {
        const url = route.request().url();
        if (url.endsWith("/theater/index.json"))
          return route.fulfill({ contentType: "application/json", body: theaterIndex });
        if (url.endsWith("/run.json")) return route.fulfill({ contentType: "application/json", body: theaterRun });
        return route.fulfill({ status: 404, body: "Not found" });
      });

      const response = await test.step("the page answers 200", async () => {
        const res = await page.goto(approved.path);
        expect(res?.status()).toBe(200);
        return res;
      });
      expect(response).not.toBeNull();

      await test.step("it has the expected title and one main heading", async () => {
        await expect(page).toHaveTitle(new RegExp(approved.title));
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      });

      await test.step("nothing is wider than the screen", async () => {
        const overflow = await page.evaluate(() => {
          const root = document.documentElement;
          const offenders = [...document.querySelectorAll<HTMLElement>("body *")]
            .filter((el) => {
              const box = el.getBoundingClientRect();
              if (box.width === 0 || box.right <= root.clientWidth + 1) return false;
              // Content inside a box that scrolls or clips on purpose is fine.
              for (let parent = el.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
                if (getComputedStyle(parent).overflowX !== "visible") return false;
              }
              return true;
            })
            .slice(0, 5)
            .map(
              (el) =>
                `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}.${[...el.classList].slice(0, 3).join(".")}`,
            );
          return { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth, offenders };
        });
        expect(overflow.offenders, `elements past the right edge at ${viewport.width}px`).toEqual([]);
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
      });

      await test.step("every image has alt text", async () => {
        const missing = await page.locator("img:not([alt])").count();
        expect(missing).toBe(0);
      });

      await test.step("the menu or a link to the dashboard is on screen", async () => {
        const menu = page.getByRole("button", { name: "Open menu" });
        if (await menu.isVisible()) {
          await menu.click();
          await expect(page.getByRole("dialog").getByRole("navigation")).toBeVisible();
          await page.keyboard.press("Escape");
        } else {
          await expect(page.locator('a[href="/dashboard/"]:visible').first()).toBeVisible();
        }
      });

      await test.step("screenshot", async () => {
        await testInfo.attach(`${approved.id}-${viewport.name}`, {
          body: await page.screenshot({ fullPage: true }),
          contentType: "image/png",
        });
      });

      expect(consoleErrors, "console errors on the page").toEqual([]);
    });
  }
}

test("the URL guard only accepts this project's site", () => {
  expect(checkedBaseUrl("https://qa-engineering-lab.vercel.app/dashboard/")).toBe(
    "https://qa-engineering-lab.vercel.app",
  );
  expect(checkedBaseUrl("http://localhost:4173")).toBe("http://localhost:4173");
  expect(() => checkedBaseUrl("https://example.com")).toThrow(/not allowed/);
  expect(() => checkedBaseUrl("https://qa-engineering-lab.vercel.app.evil.test")).toThrow(/not allowed/);
  expect(() => checkedBaseUrl("http://qa-engineering-lab.vercel.app")).toThrow(/https/);
  expect(() => checkedBaseUrl("http://169.254.169.254/")).toThrow(/not allowed/);
  expect(isSitePath("/demo/")).toBe(true);
  expect(isSitePath("//evil.test/")).toBe(false);
  expect(isSitePath("https://evil.test/")).toBe(false);
});
