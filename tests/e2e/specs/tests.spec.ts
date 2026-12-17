import { readFileSync } from "node:fs";
import { CI_DATA, expect, test } from "./support";

// Synthetic CI evidence, see fixtures/README.md: the newest run failed the full-order test (S-004).
const index = readFileSync(new URL("../fixtures/ci/index.json", import.meta.url), "utf8");
const count = async (locator: import("@playwright/test").Locator) => Number((await locator.innerText()).match(/\d+/)?.[0]);

test.describe("Tests in the dashboard", () => {
  test("the overview counts every test by type and shows the last CI result with each failure's reason", async ({
    page,
    consoleErrors,
  }) => {
    await page.goto("/dashboard/");
    const summary = page.getByTestId("inventory-summary");
    await expect(summary.getByRole("heading", { name: "Tests in this app" })).toBeVisible();
    const total = await count(summary.getByTestId("count-total"));
    const automated = await count(summary.getByTestId("count-automated"));
    const manual = await count(summary.getByTestId("count-manual"));
    expect(total).toBeGreaterThan(80);
    expect(automated + manual).toBe(total);
    let byType = 0;
    for (const type of ["unit", "integration", "e2e", "api", "accessibility", "visual", "responsive", "manual"]) {
      const value = await count(summary.getByTestId(`type-${type}`));
      expect(value, type).toBeGreaterThan(0);
      byType += value;
    }
    expect(byType).toBe(total);
    expect(await count(summary.getByTestId("type-manual"))).toBe(manual);
    // Before CI publishes anything the card says so instead of showing numbers.
    await expect(page.getByTestId("ci-latest-empty")).toBeVisible();

    await page.route(CI_DATA, (route) => route.fulfill({ contentType: "application/json", body: index }));
    await page.reload();
    const latest = page.getByTestId("ci-latest");
    await expect(latest).toContainText("Failed");
    await expect(latest.getByTestId("cases-failed")).toContainText("1");
    await expect(latest.getByTestId("ci-latest-suites")).toContainText("9 passed · 1 failed · 1 flaky · 2 skipped");
    const failures = latest.getByTestId("ci-latest-failures").getByRole("listitem");
    await expect(failures).toHaveCount(1);
    await expect(failures).toContainText("S-004");
    await expect(failures).toContainText("Why:");
    await expect(failures).toContainText('Timed out 5000ms waiting for expect(locator).toHaveText("$40.50")');
    await expect(failures).toContainText("tests/e2e/specs/shop.spec.ts");
    await latest.getByRole("link", { name: "Open the full report" }).click();
    await expect(page).toHaveURL(/\/dashboard\/reports\/$/);
    // The empty state above comes from files that answer 404 on purpose; anything else is a bug.
    expect(consoleErrors.filter((error) => !error.includes("status of 404"))).toEqual([]);
  });

  test("the test inventory filters by type and shows each test's last result", async ({ page }) => {
    await page.route(CI_DATA, (route) => route.fulfill({ contentType: "application/json", body: index }));
    await page.goto("/dashboard/tests/?type=e2e");
    const e2e = page.getByRole("button", { name: /^End-to-end \(\d+\)$/ });
    await expect(e2e).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("inventory-status")).toContainText("Last CI run:");
    await expect(page.getByTestId("inventory-status")).toContainText("1 failed");

    const order = page.getByTestId("case-S-004");
    await expect(order.getByTestId("case-result")).toHaveText("Failed", { useInnerText: true });
    await expect(order.getByTestId("case-failures")).toContainText("Why:");
    await expect(order.getByTestId("case-failures")).toContainText("Timed out 5000ms");
    await expect(page.getByTestId("case-S-006").getByTestId("case-result")).toHaveText("Passed", { useInnerText: true });
    await expect(page.getByTestId("case-U-019")).toHaveCount(0);
    expect(await page.getByTestId("inventory-list").getByRole("listitem").filter({ has: page.getByTestId("case-result") }).count()).toBe(
      await count(e2e),
    );

    await page.getByRole("button", { name: /^Unit \(\d+\)$/ }).click();
    await expect(page.getByTestId("case-U-019").getByTestId("case-result")).toHaveText("Passed", { useInnerText: true });
    await expect(page.getByTestId("case-U-019").getByRole("link", { name: "web/src/lib/demo-shop.test.ts" })).toHaveAttribute(
      "href",
      /\/blob\/main\/web\/src\/lib\/demo-shop\.test\.ts$/,
    );

    await page.getByRole("button", { name: /^All \(\d+\)$/ }).click();
    await page.getByLabel("Only what failed in the last CI run").check();
    await expect(page.getByTestId("inventory-shown")).toContainText("Showing 1 of");
    await expect(page.getByTestId("case-S-004")).toBeVisible();

    await page.getByLabel("Only what failed in the last CI run").uncheck();
    await page.getByRole("button", { name: /^Manual \(\d+\)$/ }).click();
    const first = page.getByTestId("case-MT-001");
    await expect(first.getByTestId("case-result")).toHaveText("Manual", { useInnerText: true });
    await first.getByRole("link", { name: "Steps and expected result" }).click();
    await expect(page).toHaveURL(/\/dashboard\/manual\/#MT-001$/);
  });

  test("manual tests can be marked passed, failed or blocked, and the tally survives a reload", async ({ page }) => {
    await page.goto("/dashboard/manual/");
    const cases = page.getByTestId(/^manual-MT-\d{3}$/);
    const total = await cases.count();
    expect(total).toBeGreaterThanOrEqual(10);
    const tally = page.getByTestId("manual-tally");
    await expect(tally).toHaveText(`0 of ${total} run: 0 passed, 0 failed, 0 blocked.`, { useInnerText: true });

    const first = page.getByTestId("manual-MT-001");
    await expect(first.getByRole("heading", { name: "Sign in to Lab Shop with the demo account" })).toBeVisible();
    await expect(first).toContainText("Expected result");
    await expect(first.getByRole("link", { name: "S-006" })).toHaveAttribute("href", "/dashboard/tests/#S-006");
    await first.getByRole("button", { name: "Passed" }).click();
    await page.getByTestId("manual-MT-002").getByRole("button", { name: "Failed" }).click();
    await page.getByTestId("manual-MT-003").getByRole("button", { name: "Blocked" }).click();
    await expect(tally).toHaveText(`3 of ${total} run: 1 passed, 1 failed, 1 blocked.`, { useInnerText: true });

    await page.reload();
    await expect(tally).toHaveText(`3 of ${total} run: 1 passed, 1 failed, 1 blocked.`, { useInnerText: true });
    await expect(first.getByRole("button", { name: "Passed" })).toHaveAttribute("aria-pressed", "true");
    // Picking the same mark again takes it off.
    await first.getByRole("button", { name: "Passed" }).click();
    await expect(tally).toHaveText(`2 of ${total} run: 0 passed, 1 failed, 1 blocked.`, { useInnerText: true });
    await page.getByRole("button", { name: "Clear my marks" }).click();
    await expect(tally).toHaveText(`0 of ${total} run: 0 passed, 0 failed, 0 blocked.`, { useInnerText: true });
  });
});
