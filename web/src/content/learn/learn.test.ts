import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { optionOrder } from "./order";
import { chapters, practiceQuestions } from "./practice";
import type { QuizQuestion } from "./quiz";
import { walkthrough, walkthroughQuiz, walkthroughTitle } from "./sign-in-walkthrough";

const read = (path: string) => readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8");

function checkQuestions(questions: QuizQuestion[]) {
  expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
  for (const q of questions) {
    expect(q.options.length, q.id).toBe(4);
    expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
    expect(q.answer, q.id).toBeLessThan(q.options.length);
    for (const text of [q.prompt, q.explanation, ...q.options]) {
      expect(text.en.trim(), q.id).not.toBe("");
      expect(text.es.trim(), q.id).not.toBe("");
    }
    expect(new Set(q.options.map((o) => o.en)).size, q.id).toBe(4);
  }
}

describe("How a test works", () => {
  it("shows only code that is really in the sign-in test and its page object", () => {
    expect(read("tests/e2e/specs/shop.spec.ts")).toContain(`test("${walkthroughTitle.en}"`);
    for (const step of walkthrough) expect(read(step.file), step.code).toContain(step.code);
  });

  it("has a quiz with one right answer per question", () => {
    checkQuestions(walkthroughQuiz);
  });
});

describe("QA practice", () => {
  it("covers all six syllabus chapters with sound questions", () => {
    checkQuestions(practiceQuestions);
    expect(chapters.map((c) => c.id)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const c of chapters) {
      expect(practiceQuestions.filter((q) => q.chapter === c.id).length, `chapter ${c.id}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("shuffles each question's options the same way every time, keeping all of them", () => {
    for (const q of practiceQuestions) {
      const order = optionOrder(q.id, 4);
      expect([...order].sort()).toEqual([0, 1, 2, 3]);
      expect(optionOrder(q.id, 4)).toEqual(order);
    }
    // The right answer does not always land in the same place.
    const places = new Set(practiceQuestions.map((q) => optionOrder(q.id, 4).indexOf(q.answer)));
    expect(places.size).toBeGreaterThan(2);
  });
});
