import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { addToHistory, clock, drawExam, examBank, examBlueprint, examSize, gradeExam, historyLimit, parseHistory } from "./exam";
import { examOnlyQuestions } from "./exam-questions";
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

describe("Level check", () => {
  it("has sound exam-only questions that do not repeat the practice ones", () => {
    checkQuestions(examBank);
    const practiceIds = new Set(practiceQuestions.map((q) => q.id));
    for (const q of examOnlyQuestions) expect(practiceIds.has(q.id), q.id).toBe(false);
  });

  it("draws the blueprint's mix of chapters, with no repeats, and different exams each time", () => {
    expect(examSize).toBe(20);
    for (const c of chapters) {
      expect(examBank.filter((q) => q.chapter === c.id).length, `chapter ${c.id}`).toBeGreaterThan(examBlueprint[c.id]);
    }
    let seed = 7;
    const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const first = drawExam(examBank, random);
    expect(first).toHaveLength(examSize);
    expect(new Set(first.map((q) => q.id)).size).toBe(examSize);
    for (const c of chapters) expect(first.filter((q) => q.chapter === c.id)).toHaveLength(examBlueprint[c.id]);
    const second = drawExam(examBank, random);
    expect(second.map((q) => q.id)).not.toEqual(first.map((q) => q.id));
  });

  it("grades by chapter, counts unanswered as wrong and lists chapters to review", () => {
    const questions = drawExam(examBank, () => 0);
    const allRight = Object.fromEntries(questions.map((q) => [q.id, q.answer]));
    expect(gradeExam(questions, allRight)).toMatchObject({ right: 20, total: 20, passed: true, review: [] });

    const none = gradeExam(questions, {});
    expect(none).toMatchObject({ right: 0, passed: false, review: [1, 2, 3, 4, 5, 6] });

    // 13 of 20 is exactly 65%: a pass. Miss chapter 4 (5 questions) and two of chapter 1.
    const picked = { ...allRight };
    for (const q of questions.filter((q) => q.chapter === 4)) delete picked[q.id];
    for (const q of questions.filter((q) => q.chapter === 1).slice(0, 2)) delete picked[q.id];
    const result = gradeExam(questions, picked);
    expect(result).toMatchObject({ right: 13, passed: true, review: [1, 4] });
    expect(result.byChapter.find((c) => c.chapter === 1)).toEqual({ chapter: 1, right: 2, total: 4 });
  });

  it("keeps the newest saved results and ignores anything malformed", () => {
    const record = { at: "2026-12-17T01:00:00.000Z", right: 15, total: 20, timed: true, byChapter: [{ chapter: 1, right: 3, total: 4 }] };
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory("not json")).toEqual([]);
    expect(parseHistory(JSON.stringify([record, { ...record, right: 25 }, { at: "x" }, null]))).toEqual([record]);
    let history: ReturnType<typeof parseHistory> = [];
    for (let i = 0; i < 12; i++) history = addToHistory(history, { ...record, right: i });
    expect(history).toHaveLength(historyLimit);
    expect(history[0].right).toBe(11);
    expect(clock(30 * 60)).toBe("30:00");
    expect(clock(61.2)).toBe("1:02");
    expect(clock(-3)).toBe("0:00");
  });
});
