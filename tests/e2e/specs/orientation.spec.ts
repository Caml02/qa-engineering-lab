import { expect, test } from "./support";

test.describe("First visit", () => {
  test("the landing page says in plain words what the lab is and where to start", async ({ page, consoleErrors }) => {
    await page.goto("/");
    const plain = page.getByTestId("plain-words");
    await expect(plain.getByRole("heading", { name: "What you are looking at" })).toBeVisible();
    await expect(plain.getByRole("heading", { level: 3 }).filter({ hasText: /store|shopper|watch/ })).toHaveCount(3);
    await expect(plain.getByRole("definition")).toHaveCount(4);
    await expect(plain.getByRole("link", { name: "Try the store" })).toHaveAttribute("href", "/demo/");
    await expect(plain.getByRole("link", { name: "Watch a recorded run" })).toHaveAttribute("href", "/dashboard/runs/");
    await plain.getByRole("link", { name: "See the scenarios" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Scenarios" })).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("the dashboard overview points a first-time visitor to three places", async ({ page }) => {
    await page.goto("/dashboard/");
    const start = page.getByTestId("start-here");
    await expect(start.getByRole("heading", { name: "New here? Start with these three" })).toBeVisible();
    await expect(start.getByRole("link")).toHaveCount(3);
    await start.getByRole("link", { name: /^Lab Shop/ }).click();
    await expect(page).toHaveURL(/\/demo\/$/);
  });
});
