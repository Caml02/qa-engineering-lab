import { expect, test } from "./support";

const sections = [
  "Test runs",
  "Test cases",
  "Bugs",
  "API",
  "Performance",
  "Accessibility",
  "Security",
  "Reports",
  "Activity",
];

test.describe("landing page", () => {
  test("introduces the lab and links to the dashboard", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/QA Engineering Lab/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Watch real tests run");
    await page.getByRole("link", { name: "Open the dashboard" }).click();
    await expect(page).toHaveURL(/\/dashboard\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
  });

  test("shows the real roadmap state", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("progressbar", { name: "Roadmap progress" })).toBeVisible();
    await expect(page.getByText("Diagnosis and proposal")).toBeVisible();
  });
});

test.describe("dashboard overview", () => {
  test("never shows sample metrics before real results exist", async ({ page }) => {
    await page.goto("/dashboard/");
    const metrics = page.getByRole("region", { name: "Key metrics" });
    for (const label of ["Pass rate", "Tests executed", "Flaky tests", "Median duration"]) {
      await expect(metrics.getByText(label, { exact: true })).toBeVisible();
    }
    // Each card says it has no data instead of showing a made-up number.
    await expect(metrics.getByText("No data yet")).toHaveCount(4);
    await expect(metrics).not.toContainText(/\d+(\.\d+)?\s?%/);
    await expect(page.getByText("No recorded runs yet")).toBeVisible();
  });
});

test("Live Monitors opens from the navigation", async ({ page, isMobile }) => {
  await page.goto("/dashboard/");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Dashboard" }).last().getByRole("link", { name: "Live Monitors", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Live Monitors" })).toBeVisible();
});

test.describe("dashboard sections", () => {
  for (const title of sections) {
    test(`"${title}" opens from the navigation and shows an honest empty state`, async ({ page, isMobile }) => {
      await page.goto("/dashboard/");
      if (isMobile) {
        await page.getByRole("button", { name: "Open menu" }).click();
      }
      const nav = page.getByRole("navigation", { name: "Dashboard" }).last();
      await nav.getByRole("link", { name: title, exact: true }).click();

      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      if (isMobile) {
        // The menu closes after navigating; reopen it to check the active item.
        await page.getByRole("button", { name: "Open menu" }).click();
      }
      await expect(nav.getByRole("link", { name: title, exact: true })).toHaveAttribute("aria-current", "page");
      if (isMobile) await page.keyboard.press("Escape");
      await expect(page.getByRole("status")).toContainText("No results yet");
      await expect(page.getByRole("status")).toContainText(/Real data arrives in phase \d+/);
    });
  }
});

test("unknown pages show the 404 page", async ({ page }) => {
  const response = await page.goto("/dashboard/does-not-exist/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page does not exist" })).toBeVisible();
});
