import { expect, test } from "./support";

/**
 * Case studies are files in the repository (web/src/content/case-studies), checked at build time;
 * the content contract is unit-tested in web/src/lib/content. These tests cover what a visitor
 * sees: the case studies as a section of the landing page, and the full write-up in both languages.
 */
test.describe("case studies", () => {
  test("the landing page lists them and opens the full write-up", async ({ page, consoleErrors }) => {
    await page.goto("/");
    const section = page.locator("#case-studies");
    await expect(section.getByRole("heading", { level: 2, name: "Case studies" })).toBeVisible();
    await section.getByRole("link", { name: /QA Engineering Lab/ }).click();

    await expect(page).toHaveURL(/\/work\/qa-engineering-lab\/$/);
    await expect(page.getByRole("heading", { level: 1, name: /a public QA dashboard with real results/ })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "How quality is checked" })).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("the write-up is in Spanish too, and leads back to the landing page", async ({ page }) => {
    await page.goto("/work/qa-engineering-lab/");
    await page.getByTestId("language-toggle").click();
    await expect(page.getByRole("heading", { level: 1, name: /un dashboard de QA público/ })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Cómo se revisa la calidad" })).toBeVisible();

    await page.getByRole("link", { name: "Volver a los casos de estudio" }).click();
    await expect(page).toHaveURL(/\/#case-studies$/);
  });

  test("the top bar no longer carries case studies or a blog", async ({ page, isMobile }) => {
    await page.goto("/");
    const nav = isMobile
      ? (await page.getByRole("button", { name: "Open menu" }).click(), page.getByRole("dialog"))
      : page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(nav.getByRole("link", { name: /Case studies|Blog/ })).toHaveCount(0);
  });
});
