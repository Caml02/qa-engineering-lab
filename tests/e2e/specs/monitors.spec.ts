import { readFileSync } from "node:fs";
import { MONITOR_DATA, expect, test } from "./support";

// Synthetic results, see fixtures/README.md.
const fixture = readFileSync(new URL("../fixtures/monitors-snapshot.json", import.meta.url), "utf8");

test.describe("Live Monitors", () => {
  test("shows each monitor's status, value and source from the published results", async ({ page }) => {
    await page.route(MONITOR_DATA, (route) => route.fulfill({ contentType: "application/json", body: fixture }));
    await page.goto("/dashboard/monitors/");

    const cards = page.getByRole("article");
    await expect(cards).toHaveCount(4);

    const pokemon = page.getByTestId("monitor-pokemon-tcg");
    await expect(pokemon).toContainText("Passing");
    await expect(pokemon).toContainText("€0.50");
    await expect(pokemon).toContainText("100%");
    await expect(pokemon.getByRole("link", { name: /Source: TCGdex/ })).toHaveAttribute("href", "https://tcgdex.dev/");

    await expect(page.getByTestId("monitor-usd-mxn")).toContainText("18.5000 MXN");
    await expect(page.getByTestId("monitor-usd-mxn")).toContainText("The trend line appears after a few more checks.");
  });

  test("explains why a check failed", async ({ page }) => {
    await page.route(MONITOR_DATA, (route) => route.fulfill({ contentType: "application/json", body: fixture }));
    await page.goto("/dashboard/monitors/");

    const quakes = page.getByTestId("monitor-usgs-earthquakes");
    await expect(quakes).toContainText("Failing");
    await quakes.getByText(/Assertions in the last check \(3\/4 passed\)/).click();
    await expect(quakes.getByRole("listitem").filter({ hasText: "Feed was generated recently" })).toContainText(
      "Expected ≤ 30 min, got 3.0 h",
    );

    const gold = page.getByTestId("monitor-gold-spot");
    await expect(gold).toContainText("Unreachable");
    await expect(gold).toContainText("could not reach the source: No response within 15000 ms");
  });

  test("says so when no results have been published yet", async ({ page }) => {
    await page.goto("/dashboard/monitors/");
    await expect(page.getByRole("status")).toContainText("No monitor results yet");
    await expect(page.getByRole("article")).toHaveCount(0);
  });

  test("refuses to show a results file that breaks the schema", async ({ page }) => {
    await page.route(MONITOR_DATA, (route) =>
      route.fulfill({ contentType: "application/json", body: JSON.stringify({ schemaVersion: 99, monitors: "?" }) }),
    );
    await page.goto("/dashboard/monitors/");
    await expect(page.getByRole("status")).toContainText("Monitor results could not be read");
    await expect(page.getByRole("article")).toHaveCount(0);
  });

  test("the overview lists each monitor's latest status", async ({ page }) => {
    await page.route(MONITOR_DATA, (route) => route.fulfill({ contentType: "application/json", body: fixture }));
    await page.goto("/dashboard/");
    const list = page.getByRole("list", { name: "Monitors" });
    await expect(list.getByRole("listitem")).toHaveCount(4);
    await expect(list.getByRole("listitem").filter({ hasText: "Earthquakes" })).toContainText("Failing");
    await page.getByRole("link", { name: "See every check and its assertions" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Live Monitors" })).toBeVisible();
  });
});
