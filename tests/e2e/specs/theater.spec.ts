import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { THEATER_DATA, animationsSettled, expect, test } from "./support";

// Synthetic index and run, see fixtures/README.md.
const index = readFileSync(new URL("../fixtures/theater/index.json", import.meta.url), "utf8");
const run = readFileSync(new URL("../fixtures/theater/run.json", import.meta.url), "utf8");

test.describe("Test Theater", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(THEATER_DATA, (route) => {
      const url = route.request().url();
      if (url.endsWith("/theater/index.json")) return route.fulfill({ contentType: "application/json", body: index });
      if (url.endsWith("/run.json")) return route.fulfill({ contentType: "application/json", body: run });
      return route.fulfill({ status: 404, body: "Not found" });
    });
  });

  test("opens on the newest run with the failing test first", async ({ page }) => {
    await page.goto("/dashboard/runs/");
    await expect(page.getByRole("heading", { level: 1, name: "Test runs" })).toBeVisible();
    await expect(page.getByTestId("run-list").getByRole("button")).toHaveCount(2);
    await expect(page.getByTestId("run-fixture-run-2")).toHaveAttribute("aria-pressed", "true");

    const tests = page.getByRole("list", { name: "Tests" }).getByRole("button");
    await expect(tests).toHaveCount(2);
    await expect(tests.first()).toContainText("a full order");

    const detail = page.getByTestId("test-detail");
    await expect(detail.getByRole("heading", { level: 2 })).toContainText("a full order");
    await expect(detail.getByText('Expected: "$60.30"').first()).toBeVisible();
    await expect(detail.getByTestId("console-log")).toHaveText("Uncaught: synthetic error for the fixture");
  });

  test("links each test's video and trace", async ({ page }) => {
    await page.goto("/dashboard/runs/");
    await page.getByTestId("test-search-chromium").click();
    const detail = page.getByTestId("test-detail");
    await expect(detail.getByRole("heading", { level: 2 })).toContainText("a shopper finds products");
    await expect(detail.locator("video")).toHaveAttribute(
      "src",
      /\/theater\/runs\/fixture-run-2\/search-chromium\/video\.webm$/,
    );
    await expect(detail.getByRole("link", { name: "Open the trace in Playwright Trace Viewer" })).toHaveAttribute(
      "href",
      /^https:\/\/trace\.playwright\.dev\/\?trace=https%3A%2F%2F.+search-chromium%2Ftrace\.zip$/,
    );
    await expect(detail.getByText("The page logged no errors.")).toBeVisible();
  });

  test("has no serious or critical axe violations with a run open", async ({ page }) => {
    await page.goto("/dashboard/runs/");
    await expect(page.getByTestId("test-detail")).toBeVisible();
    await animationsSettled(page);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });

  test("says so when nothing has been recorded yet", async ({ page }) => {
    await page.route(THEATER_DATA, (route) => route.fulfill({ status: 404, body: "Not found" }));
    await page.goto("/dashboard/runs/");
    await expect(page.getByRole("status")).toContainText("No recorded runs yet");
  });
});
