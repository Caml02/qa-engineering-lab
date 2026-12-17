import { expect, test } from "./support";

test.describe("Lab scenarios", () => {
  test("every Lab Shop test is a scenario with its steps and three ways to run it", async ({ page, consoleErrors }) => {
    await page.goto("/dashboard/lab/");
    await expect(page.getByRole("heading", { level: 1, name: "Scenarios" })).toBeVisible();
    await expect(page.getByTestId(/^scenario-/)).toHaveCount(8);

    const lockout = page.getByTestId("scenario-lockout");
    await expect(lockout.getByRole("heading", { name: "Three wrong passwords lock the sign-in" })).toBeVisible();
    await expect(lockout.getByRole("listitem")).toHaveCount(3);
    await expect(lockout.getByText("pnpm lab:run lockout")).toBeVisible();
    await expect(lockout.getByRole("link", { name: "Try it by hand" })).toHaveAttribute("href", "/demo/login/");
    expect(consoleErrors).toEqual([]);
  });

  test("Run on the site opens Run it yourself with that scenario picked", async ({ page }) => {
    await page.goto("/dashboard/lab/");
    await page.getByTestId("scenario-wrong-password").getByRole("link", { name: "Run on the site" }).click();
    await expect(page).toHaveURL(/\/dashboard\/runs\/\?test=wrong-password#run-it-yourself$/);
    await expect(page.getByTestId("run-it-yourself").getByRole("radio", { name: "A wrong password is refused" })).toBeChecked();
  });
});
