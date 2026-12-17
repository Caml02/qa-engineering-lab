"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { L } from "@/components/site/l";
import { optionOrder } from "@/content/learn/order";
import type { QuizQuestion } from "@/content/learn/quiz";

type Answers = Record<string, { picked: number; checked: boolean }>;

/** Multiple-choice questions answered one at a time, each with its explanation. Nothing is stored. */
export function Quiz({ questions, name }: { questions: QuizQuestion[]; name: string }) {
  const [answers, setAnswers] = useState<Answers>({});
  const checked = questions.filter((q) => answers[q.id]?.checked);
  const right = checked.filter((q) => answers[q.id]?.picked === q.answer).length;

  return (
    <div className="flex flex-col gap-4" data-testid={`quiz-${name}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm" aria-live="polite" data-testid="quiz-score">
          <L
            en={`${right} right of ${checked.length} answered · ${questions.length} questions`}
            es={`${right} correctas de ${checked.length} respondidas · ${questions.length} preguntas`}
          />
        </p>
        {checked.length > 0 ? (
          <Button type="button" variant="outline" size="sm" onClick={() => setAnswers({})}>
            <RotateCcw aria-hidden="true" />
            <L en="Start over" es="Empezar de nuevo" />
          </Button>
        ) : null}
      </div>
      <ol className="flex flex-col gap-4">
        {questions.map((question, index) => {
          const state = answers[question.id];
          const done = state?.checked === true;
          const correct = done && state.picked === question.answer;
          return (
            <li key={question.id} className="rounded-xl border bg-card p-4" data-testid={`question-${question.id}`}>
              <fieldset className="flex flex-col gap-3" disabled={done}>
                <legend className="mb-3 font-medium">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <L {...question.prompt} />
                </legend>
                {optionOrder(question.id, question.options.length).map((option) => (
                  <label
                    key={option}
                    className="flex items-start gap-2 text-sm has-[:disabled]:opacity-80"
                    data-correct={done && option === question.answer ? "true" : undefined}
                  >
                    <input
                      type="radio"
                      name={`${name}-${question.id}`}
                      value={option}
                      checked={state?.picked === option}
                      onChange={() => setAnswers((a) => ({ ...a, [question.id]: { picked: option, checked: false } }))}
                      className="mt-0.5 accent-[var(--brand)]"
                    />
                    <span className={done && option === question.answer ? "font-medium text-success" : undefined}>
                      <L {...question.options[option]} />
                    </span>
                  </label>
                ))}
              </fieldset>
              {done ? (
                <div className="mt-3 flex flex-col gap-1 rounded-lg border bg-muted/40 p-3 text-sm" role="status">
                  <p className={`flex items-center gap-2 font-medium ${correct ? "text-success" : "text-destructive"}`}>
                    {correct ? (
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                    ) : (
                      <XCircle className="size-4" aria-hidden="true" />
                    )}
                    {correct ? <L en="Right" es="Correcto" /> : <L en="Not quite" es="No exactamente" />}
                  </p>
                  <p className="text-muted-foreground">
                    <L {...question.explanation} />
                  </p>
                </div>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  className="mt-3"
                  disabled={state === undefined}
                  onClick={() => setAnswers((a) => ({ ...a, [question.id]: { picked: state!.picked, checked: true } }))}
                >
                  <L en="Check answer" es="Revisar respuesta" />
                </Button>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
