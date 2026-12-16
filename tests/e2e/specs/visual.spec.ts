import { test } from "@playwright/test";

// Captures full-page screenshots as evidence in the HTML report.
// These are attachments for human review, not pixel comparisons (those come later, see docs/ROADMAP.md).
const pages = [
  { name: "landing", path: "/" },
  { name: "overview", path: "/dashboard/" },
  { name: "section-runs", path: "/dashboard/runs/" },
];

for (const { name, path } of pages) {
  test(`screenshot: ${name}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await testInfo.attach(`${name}-${testInfo.project.name}`, {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
  });
}
