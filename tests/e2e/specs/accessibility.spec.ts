import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { MONITOR_DATA, expect, test } from "./support";

// Synthetic results, see fixtures/README.md, so the monitor cards are checked too.
const fixture = readFileSync(new URL("../fixtures/monitors-snapshot.json", import.meta.url), "utf8");

const pages = ["/", "/dashboard/", "/dashboard/runs/", "/dashboard/monitors/"];

for (const path of pages) {
  test(`${path} has no serious or critical axe violations`, async ({ page }) => {
    await page.route(MONITOR_DATA, (route) => route.fulfill({ contentType: "application/json", body: fixture }));
    await page.goto(path);
    if (path === "/dashboard/monitors/") await expect(page.getByRole("article")).toHaveCount(4);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });
}

test("keyboard users can skip straight to the content", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard navigation is checked on desktop only");
  await page.goto("/dashboard/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});
