import { expect, test } from "./support";

test.describe("Locator practice", () => {
  test("the playground highlights what a locator finds and explains a strict mode violation", async ({
    page,
    consoleErrors,
  }) => {
    await page.goto("/dashboard/locators/");
    await expect(page.getByRole("heading", { level: 1, name: "Locator practice" })).toBeVisible();
    const playground = page.getByTestId("playground");
    const input = playground.getByTestId("playground-input");

    await input.fill(".menu .item");
    await expect(playground.getByTestId("locator-count")).toHaveText("2 elements match", { useInnerText: true });
    await expect(page.getByTestId("sandbox-preview").locator("[data-match]")).toHaveCount(2);
    await expect(page.getByTestId("sandbox-source").locator("[data-match]")).toHaveCount(2);

    await playground.getByRole("button", { name: "XPath" }).click();
    await input.fill("//button(starts-with='Save')");
    await expect(playground.getByTestId("locator-error")).toContainText("Not a valid XPath expression");

    await playground.getByRole("button", { name: "Playwright" }).click();
    await input.fill("page.getByRole('button', { name: 'Cancel' }).click()");
    await expect(playground.getByTestId("locator-count")).toHaveText("3 elements match", { useInnerText: true });
    await expect(playground.getByTestId("locator-strict")).toContainText("strict mode violation");
    expect(consoleErrors).toEqual([]);
  });

  test("every challenge shows its answer after a wrong try, and that answer solves it", async ({ page }) => {
    await page.goto("/dashboard/locators/");
    const cards = page.getByTestId(/^challenge-/);
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(10);
    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);
      const field = card.getByRole("textbox");
      await field.fill("nothing-matches-this");
      await card.getByRole("button", { name: "Check" }).click();
      await expect(card.getByRole("status")).toContainText("Not yet");
      const answer = (await card.getByTestId("challenge-answer").textContent()) ?? "";
      await field.fill(answer);
      await card.getByRole("button", { name: "Check" }).click();
      await expect(card.getByRole("status"), answer).toContainText("Right");
      await expect(card.getByRole("status")).toContainText("Why:");
    }
  });

  test("the review quiz explains a wrong answer", async ({ page }) => {
    await page.goto("/dashboard/locators/");
    const question = page.getByTestId("question-loc-css-combined");
    await question.getByRole("radio", { name: ".input-lg > email", exact: true }).check();
    await question.getByRole("button", { name: "Check answer" }).click();
    await expect(question.getByRole("status")).toContainText("Not quite");
    await expect(page.getByTestId("quiz-locators").getByTestId("quiz-score")).toContainText("0 right of 1 answered · 10 questions");

    // The review comes in three blocks of ten, each scored on its own.
    await expect(page.getByRole("heading", { level: 3, name: /^Block [123]:/ })).toHaveCount(3);
    const exact = page.getByTestId("question-loc-exact");
    await exact.getByRole("radio", { name: /^The name must be the whole text/ }).check();
    await exact.getByRole("button", { name: "Check answer" }).click();
    await expect(exact.getByRole("status")).toContainText("exact: true asks for the whole text");
    await expect(page.getByTestId("quiz-locators-3").getByTestId("quiz-score")).toContainText("1 right of 1 answered · 10 questions");
  });
});
