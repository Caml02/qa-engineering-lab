import { expect, test } from "./support";

test.describe("Learn", () => {
  test("How a test works reads the sign-in test line by line and checks the visitor's answers", async ({
    page,
    consoleErrors,
  }) => {
    await page.goto("/dashboard/how-it-works/");
    await expect(page.getByRole("heading", { level: 1, name: "How a test works" })).toBeVisible();
    await expect(page.getByTestId("walkthrough-step")).toHaveCount(7);
    await expect(page.getByTestId("walkthrough-step").first()).toContainText('getByRole("link", { name: "Sign in" })');

    const question = page.getByTestId("question-role-locator");
    await question.getByRole("radio", { name: /so a visual redesign does not break the test/ }).check();
    await question.getByRole("button", { name: "Check answer" }).click();
    await expect(question.getByRole("status")).toContainText("Right");
    await expect(page.getByTestId("quiz-walkthrough").getByTestId("quiz-score")).toContainText(
      "1 right of 1 answered · 4 questions",
    );
    expect(consoleErrors).toEqual([]);
  });

  test("QA practice filters by syllabus chapter and explains a wrong answer", async ({ page }) => {
    await page.goto("/dashboard/practice/");
    await expect(page.getByRole("heading", { level: 1, name: "QA practice" })).toBeVisible();
    await page.getByRole("button", { name: /^4\. Test analysis and design/ }).click();
    await expect(page.getByTestId(/^question-/)).toHaveCount(5);

    const question = page.getByTestId("question-c4-boundaries");
    await question.getByRole("radio", { name: "1 and 10", exact: true }).check();
    await question.getByRole("button", { name: "Check answer" }).click();
    await expect(question.getByRole("status")).toContainText("Not quite");
    await expect(question.getByRole("status")).toContainText("0 and 1, 10 and 11");

    await page.getByRole("button", { name: "Start over" }).click();
    await expect(question.getByRole("button", { name: "Check answer" })).toBeDisabled();
  });
});
