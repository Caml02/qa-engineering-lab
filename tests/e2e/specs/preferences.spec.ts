import { expect, test } from "./support";

test.describe("language", () => {
  test("the bar switches the site between English and Spanish and remembers the choice", async ({ page }) => {
    await page.goto("/dashboard/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();

    await page.getByTestId("language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1, name: "Resumen" })).toBeVisible();
    await expect(page.getByTestId("language-toggle")).toHaveAccessibleName("EN, view in English");

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Resumen" })).toBeVisible();

    await page.getByTestId("language-toggle").click();
    await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
  });

  test.describe("with a Spanish browser", () => {
    test.use({ locale: "es-MX" });

    test("opens in Spanish on the first visit", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("lang", "es");
      await expect(page.getByRole("link", { name: "Abrir el dashboard" })).toBeVisible();
    });
  });
});

test.describe("theme", () => {
  test.use({ colorScheme: "light" });

  test("follows the system theme, then the choice in the bar, and remembers it", async ({ page }) => {
    await page.goto("/dashboard/");
    const html = page.locator("html");
    await expect(html).not.toHaveClass(/\bdark\b/);

    await page.getByTestId("theme-toggle").click();
    await expect(html).toHaveClass(/\bdark\b/);
    await expect(page.getByTestId("theme-toggle")).toHaveAccessibleName("Use light theme");

    await page.reload();
    await expect(html).toHaveClass(/\bdark\b/);
  });
});

test.describe("site search", () => {
  test("finds a page by name and opens it", async ({ page }) => {
    await page.goto("/dashboard/");
    await page.getByTestId("search-open").click();
    const box = page.getByRole("combobox", { name: "Search the lab" });
    await expect(box).toBeFocused();
    await box.fill("monitors");
    await expect(page.getByRole("option").first()).toContainText("Live Monitors");
    await box.press("Enter");
    await expect(page).toHaveURL(/\/dashboard\/monitors\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Live Monitors" })).toBeVisible();
  });

  test("opens with Ctrl+K and says when nothing matches", async ({ page, isMobile }) => {
    test.skip(isMobile, "Keyboard shortcuts are checked on desktop only");
    await page.goto("/");
    await page.keyboard.press("Control+k");
    const box = page.getByRole("combobox", { name: "Search the lab" });
    await expect(box).toBeFocused();
    await box.fill("zzzz");
    await expect(page.getByRole("dialog")).toContainText("Nothing matches that search.");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("matches Spanish words without accents", async ({ page }) => {
    await page.goto("/dashboard/");
    await page.getByTestId("language-toggle").click();
    await page.getByTestId("search-open").click();
    const box = page.getByRole("combobox", {
      name: "Buscar en el laboratorio",
    });
    await box.fill("tienda");
    await expect(page.getByRole("option").first()).toContainText("Lab Shop");
  });
});
