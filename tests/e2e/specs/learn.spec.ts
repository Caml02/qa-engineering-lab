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

test.describe("Level check", () => {
  test("grades an exam, shows what to review and keeps the result in this browser", async ({ page, consoleErrors }) => {
    await page.goto("/dashboard/exam/");
    await expect(page.getByRole("heading", { level: 1, name: "QA level check" })).toBeVisible();
    await expect(page.getByText("No results yet.")).toBeVisible();

    await page.getByRole("button", { name: "Start the exam" }).click();
    await expect(page.getByTestId(/^exam-question-/)).toHaveCount(20);
    await expect(page.getByTestId("exam-timer")).toHaveCount(0);
    await page.getByTestId(/^exam-question-/).first().getByRole("radio").first().check();
    await expect(page.getByTestId("exam-progress")).toContainText("1 of 20 answered");
    await expect(page.getByText("19 unanswered questions count as wrong.")).toBeVisible();

    await page.getByRole("button", { name: "Finish and grade" }).click();
    const result = page.getByTestId("exam-result");
    await expect(result).toContainText(/[01] \/ 20/);
    await expect(result).toContainText("Not yet: you need 65%");
    await expect(page.getByTestId("exam-chapters").locator("tbody tr")).toHaveCount(6);
    expect(await page.getByTestId("exam-missed").count()).toBeGreaterThanOrEqual(19);

    // The review links open the practice page on that chapter.
    await page.getByTestId("exam-review").getByRole("link", { name: /Practise chapter 4/ }).click();
    await expect(page).toHaveURL(/\/dashboard\/practice\/#chapter-4$/);
    await expect(page.getByRole("button", { name: /^4\. Test analysis and design/ })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/dashboard/exam/");
    await expect(page.getByTestId("exam-history").getByRole("listitem")).toHaveCount(1);
    await expect(page.getByTestId("exam-history")).toContainText("Not yet");
    await page.getByRole("button", { name: "Clear my results" }).click();
    await expect(page.getByText("No results yet.")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("a timed exam grades itself when the 30 minutes run out", async ({ page }) => {
    await page.clock.install();
    await page.goto("/dashboard/exam/");
    await page.getByRole("checkbox", { name: "Time me (30 minutes)" }).check();
    await page.getByRole("button", { name: "Start the exam" }).click();
    await expect(page.getByTestId("exam-timer")).toHaveText("30:00");
    await page.clock.fastForward("29:59");
    await expect(page.getByTestId("exam-timer")).toHaveText("0:01");
    await page.clock.fastForward(2000);
    await expect(page.getByTestId("exam-result")).toContainText("0 / 20");
    await page.getByRole("button", { name: "Take another exam" }).click();
    await expect(page.getByTestId("exam-history")).toContainText("timed");
  });
});
