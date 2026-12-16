import { readFileSync } from "node:fs";
import { MONITOR_DATA, test } from "./support";

// Synthetic results, see fixtures/README.md.
const fixture = readFileSync(new URL("../fixtures/monitors-snapshot.json", import.meta.url), "utf8");

// Captures full-page screenshots as evidence in the HTML report.
// These are attachments for human review, not pixel comparisons (those come later, see docs/ROADMAP.md).
const pages = [
  { name: "landing", path: "/" },
  { name: "overview", path: "/dashboard/" },
  { name: "section-runs", path: "/dashboard/runs/" },
  { name: "monitors-fixture", path: "/dashboard/monitors/" },
  { name: "lab-shop", path: "/demo/" },
];

for (const { name, path } of pages) {
  test(`screenshot: ${name}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route(MONITOR_DATA, (route) => route.fulfill({ contentType: "application/json", body: fixture }));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await testInfo.attach(`${name}-${testInfo.project.name}`, {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
  });
}
