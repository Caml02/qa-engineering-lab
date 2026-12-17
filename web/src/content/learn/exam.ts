import { examOnlyQuestions } from "./exam-questions";
import { chapters, practiceQuestions, type PracticeQuestion } from "./practice";

/**
 * The level check: a short graded exam drawn from the practice questions and the exam-only ones.
 * Its mix of chapters follows the weight each chapter has in the ISTQB Foundation Level exam,
 * scaled down to 20 questions and 30 minutes, with the same 65% pass mark.
 */
export const examBank: PracticeQuestion[] = [...practiceQuestions, ...examOnlyQuestions];

/** How many questions each chapter gets in one exam. */
export const examBlueprint: Record<number, number> = { 1: 4, 2: 3, 3: 2, 4: 5, 5: 4, 6: 2 };
export const examSize = Object.values(examBlueprint).reduce((sum, n) => sum + n, 0);
export const examMinutes = 30;
export const passMark = 0.65;

/** Picks a new exam: the blueprint's number of questions from each chapter, in chapter order. */
export function drawExam(bank: PracticeQuestion[] = examBank, random: () => number = Math.random) {
  return chapters.flatMap((chapter) => {
    const pool = bank.filter((q) => q.chapter === chapter.id);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, examBlueprint[chapter.id] ?? 0);
  });
}

export type ChapterScore = { chapter: number; right: number; total: number };
export type ExamResult = { right: number; total: number; passed: boolean; byChapter: ChapterScore[]; review: number[] };

/** Grades an exam. Unanswered questions count as wrong. review lists the chapters under the pass mark. */
export function gradeExam(questions: PracticeQuestion[], picked: Record<string, number>): ExamResult {
  const byChapter = chapters
    .map((chapter) => {
      const own = questions.filter((q) => q.chapter === chapter.id);
      return { chapter: chapter.id, right: own.filter((q) => picked[q.id] === q.answer).length, total: own.length };
    })
    .filter((score) => score.total > 0);
  const right = byChapter.reduce((sum, c) => sum + c.right, 0);
  const total = questions.length;
  return {
    right,
    total,
    passed: total > 0 && right / total >= passMark,
    byChapter,
    review: byChapter.filter((c) => c.right / c.total < passMark).map((c) => c.chapter),
  };
}

export type ExamRecord = { at: string; right: number; total: number; timed: boolean; byChapter: ChapterScore[] };
export const historyLimit = 10;

const isCount = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;

/** Reads the saved results, newest first, dropping anything malformed. */
export function parseHistory(raw: string | null): ExamRecord[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (r): r is ExamRecord =>
        typeof r?.at === "string" &&
        !Number.isNaN(Date.parse(r.at)) &&
        isCount(r.right) &&
        isCount(r.total) &&
        r.total > 0 &&
        r.right <= r.total &&
        typeof r.timed === "boolean" &&
        Array.isArray(r.byChapter) &&
        r.byChapter.every(
          (c: unknown) =>
            isCount((c as ChapterScore)?.chapter) &&
            isCount((c as ChapterScore)?.right) &&
            isCount((c as ChapterScore)?.total),
        ),
    )
    .slice(0, historyLimit);
}

/** Adds a result to the front of the saved ones, keeping the newest historyLimit. */
export function addToHistory(history: ExamRecord[], record: ExamRecord): ExamRecord[] {
  return [record, ...history].slice(0, historyLimit);
}

/** Formats seconds as m:ss. */
export function clock(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
