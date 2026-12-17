import type { Text } from "@/lib/i18n";

/** One multiple-choice question with exactly one right answer and why. */
export type QuizQuestion = {
  id: string;
  prompt: Text;
  options: Text[];
  /** Index of the right option. */
  answer: number;
  explanation: Text;
};
