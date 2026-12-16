import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { CI_DATA, animationsSettled, expect, test } from "./support";

// Synthetic CI evidence, see fixtures/README.md: the newest run failed one e2e test.
const index = readFileSync(new URL("../fixtures/ci/index.json", import.meta.url), "utf8");

test.describe("CI evidence", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(CI_DATA, (route) => route.fulfill({ contentType: "application/json", body: index }));
  });

  test("Reports shows the newest run on main with each suite and what failed", async ({ page, consoleErrors }) => {
    await page.goto("/dashboard/reports/");
    const report = page.getByTestId("ci-report");
    await expect(report.getByRole("heading", { name: "Latest run on main" })).toBeVisible();
    await expect(report.getByRole("link", { name: "bbbbbbb" })).toHaveAttribute("href", /\/commit\/b{40}$/);
    await expect(report).toContainText("E2E: failed");

    const unit = page.getByTestId("ci-suite-unit");
    await expect(unit).toContainText("12 passed · 0 failed · 0 flaky · 0 skipped");
    await expect(unit.getByRole("row")).toHaveCount(3);

    const e2e = page.getByTestId("ci-suite-e2e");
    await expect(e2e).toContainText("9 passed · 1 failed · 1 flaky · 2 skipped");
    await expect(e2e).toContainText("1 min 1 s");
    await expect(e2e.getByTestId("ci-failures")).toHaveText(
      "[chromium] shop.spec.ts › a full order: cart, coupon, free shipping and checkout",
    );
    await expect(report.getByRole("link", { name: /Open the CI run/ })).toHaveAttribute("href", /\/actions\/runs\/2$/);

    await animationsSettled(page);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("Activity lists each run on main, newest first", async ({ page }) => {
    await page.goto("/dashboard/activity/");
    const items = page.getByTestId("ci-activity").getByRole("listitem");
    await expect(items).toHaveCount(2);
    await expect(items.first()).toContainText("Failed");
    await expect(items.first()).toContainText("fixture commit that breaks a test");
    await expect(items.nth(1)).toContainText("Passed");
    await expect(items.nth(1)).toContainText("docs: fixture commit that passes");
    await expect(items.nth(1).getByText("aaaaaaa")).toBeVisible();
  });
});
