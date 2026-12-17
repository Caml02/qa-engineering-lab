import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { MONITOR_DATA, animationsSettled, expect, test } from "./support";

// Synthetic results, see fixtures/README.md, so the monitor cards are checked too.
const fixture = readFileSync(new URL("../fixtures/monitors-snapshot.json", import.meta.url), "utf8");

// Axe reads colors as they are painted, so entrance animations must not be caught mid-fade.
test.use({ contextOptions: { reducedMotion: "reduce" } });

/** One line per violation, naming the elements and, for contrast, the colors axe measured. */
function describe(v: { id: string; help: string; nodes: { target: unknown[]; any: { message: string }[] }[] }) {
  const nodes = v.nodes.map((n) => `${n.target.join(" ")} (${n.any[0]?.message ?? ""})`).join("; ");
  return `${v.id}: ${v.help}: ${nodes}`;
}

const pages = [
  "/",
  "/dashboard/",
  "/dashboard/runs/",
  "/dashboard/monitors/",
  "/demo/",
  "/demo/cart/",
  "/dashboard/lab/",
  "/demo/login/",
  "/dashboard/how-it-works/",
  "/dashboard/practice/",
  "/dashboard/exam/",
  "/dashboard/locators/",
  "/dashboard/tests/",
  "/dashboard/manual/",
  "/work/qa-engineering-lab/",
];

for (const path of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} has no serious or critical axe violations (${colorScheme} theme)`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.route(MONITOR_DATA, (route) => route.fulfill({ contentType: "application/json", body: fixture }));
      await page.goto(path);
      if (path === "/dashboard/monitors/") await expect(page.getByRole("article")).toHaveCount(4);
      await animationsSettled(page);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(blocking.map(describe)).toEqual([]);
    });
  }
}

test("the Spanish version has no serious or critical axe violations", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("lab:locale", "es"));
  await page.goto("/dashboard/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await animationsSettled(page);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(blocking.map(describe)).toEqual([]);
});

test("keyboard users can skip straight to the content", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard navigation is checked on desktop only");
  await page.goto("/dashboard/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});
