import { expect, test } from "./support";

/**
 * Case studies and blog posts come from Sanity at build time. CI builds without a project ID,
 * so these tests cover the pages as a fork or a fresh clone sees them: reachable, and honest
 * about having nothing published. The content contract itself is unit-tested in web/src/sanity.
 */
test.describe("case studies and blog", () => {
  for (const { path, heading, headingEs, empty } of [
    { path: "/work/", heading: "Case studies", headingEs: "Casos", empty: "No case studies published yet" },
    { path: "/blog/", heading: "Blog", headingEs: "Blog", empty: "No posts published yet" },
  ]) {
    test(`${path} says nothing is published yet, in both languages`, async ({ page, consoleErrors }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await expect(page.getByRole("status")).toContainText(empty);
      await expect(page.getByRole("status")).not.toContainText("phase");

      await page.getByTestId("language-toggle").click();
      await expect(page.getByRole("heading", { level: 1, name: headingEs })).toBeVisible();
      expect(consoleErrors).toEqual([]);
    });
  }

  test("an unknown article is not found", async ({ page }) => {
    const response = await page.goto("/work/none/");
    expect(response?.ok()).toBeTruthy();
    await expect(page.getByRole("heading", { level: 1, name: "This page does not exist" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});

test("the top bar reaches case studies and the blog", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Case studies" }).click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Case studies" }).click();
  }
  await expect(page).toHaveURL(/\/work\/$/);

  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Blog" }).click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Blog" }).click();
  }
  await expect(page).toHaveURL(/\/blog\/$/);
});
