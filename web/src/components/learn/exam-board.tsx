"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Play, RotateCcw, Timer, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { L } from "@/components/site/l";
import { useLocale } from "@/components/site/use-preferences";
import {
  clock,
  drawExam,
  examMinutes,
  examSize,
  gradeExam,
  passMark,
  type ExamResult,
} from "@/content/learn/exam";
import { optionOrder } from "@/content/learn/order";
import { chapters, type PracticeQuestion } from "@/content/learn/practice";
import { useExamHistory } from "./use-exam-history";

type Taking = { questions: PracticeQuestion[]; picked: Record<string, number>; deadline: number | null };
type State =
  | { step: "intro" }
  | ({ step: "taking" } & Taking)
  | { step: "done"; questions: PracticeQuestion[]; picked: Record<string, number>; result: ExamResult };

const percent = (right: number, total: number) => Math.round((right / total) * 100);
const chapterTitle = (id: number) => chapters.find((c) => c.id === id)!.title;

/** The level check: a timed or untimed graded exam, with a score per chapter and what to review. */
export function ExamBoard() {
  const [state, setState] = useState<State>({ step: "intro" });
  const [timed, setTimed] = useState(false);
  const { history, save, clear } = useExamHistory();
  const top = useRef<HTMLDivElement>(null);

  const start = () => {
    const questions = drawExam();
    setState({ step: "taking", questions, picked: {}, deadline: timed ? Date.now() + examMinutes * 60_000 : null });
    top.current?.scrollIntoView({ block: "start" });
  };

  const finish = (taking: Taking) => {
    const result = gradeExam(taking.questions, taking.picked);
    save({
      at: new Date().toISOString(),
      right: result.right,
      total: result.total,
      timed: taking.deadline !== null,
      byChapter: result.byChapter,
    });
    setState({ step: "done", questions: taking.questions, picked: taking.picked, result });
    top.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={top} className="flex scroll-mt-24 flex-col gap-6" data-testid="exam">
      {state.step === "intro" ? (
        <Intro timed={timed} setTimed={setTimed} start={start} history={history} clear={clear} />
      ) : state.step === "taking" ? (
        <Taking
          taking={state}
          pick={(id, option) => setState({ ...state, picked: { ...state.picked, [id]: option } })}
          finish={() => finish(state)}
        />
      ) : (
        <Results
          questions={state.questions}
          picked={state.picked}
          result={state.result}
          again={() => setState({ step: "intro" })}
        />
      )}
    </div>
  );
}

function Intro({
  timed,
  setTimed,
  start,
  history,
  clear,
}: {
  timed: boolean;
  setTimed: (timed: boolean) => void;
  start: () => void;
  history: ReturnType<typeof useExamHistory>["history"];
  clear: () => void;
}) {
  const { locale } = useLocale();
  return (
    <>
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
          <li>
            <L
              en={`${examSize} questions drawn from all six chapters, in the same mix as the real exam, different each time.`}
              es={`${examSize} preguntas de los seis capítulos, en la misma proporción que el examen real, distintas cada vez.`}
            />
          </li>
          <li>
            <L
              en={`You pass with ${passMark * 100}% or more, the same mark as the ISTQB Foundation Level exam. Unanswered questions count as wrong.`}
              es={`Apruebas con ${passMark * 100}% o más, la misma calificación que el examen ISTQB Foundation Level. Las preguntas sin responder cuentan como incorrectas.`}
            />
          </li>
          <li>
            <L
              en="Answers are graded at the end, with your score per chapter and what to review. Your results are kept only in this browser."
              es="Las respuestas se califican al final, con tu puntaje por capítulo y qué repasar. Tus resultados se guardan solo en este navegador."
            />
          </li>
        </ul>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={timed}
            onChange={(event) => setTimed(event.target.checked)}
            className="accent-[var(--brand)]"
          />
          <L en={`Time me (${examMinutes} minutes)`} es={`Tomar el tiempo (${examMinutes} minutos)`} />
        </label>
        <div>
          <Button type="button" onClick={start}>
            <Play aria-hidden="true" />
            <L en="Start the exam" es="Empezar el examen" />
          </Button>
        </div>
      </div>
      <section aria-labelledby="exam-history" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="exam-history" className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            <L en="Your last results" es="Tus últimos resultados" />
          </h2>
          {history.length > 0 ? (
            <Button type="button" variant="outline" size="sm" onClick={clear}>
              <Trash2 aria-hidden="true" />
              <L en="Clear my results" es="Borrar mis resultados" />
            </Button>
          ) : null}
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            <L en="No results yet. Take the exam to see your progress here." es="Aún no hay resultados. Haz el examen para ver tu avance aquí." />
          </p>
        ) : (
          <ol className="flex flex-col gap-2" data-testid="exam-history">
            {history.map((record) => (
              <li key={record.at} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border px-3 py-2 text-sm">
                <span className="font-mono">
                  {record.right} / {record.total} · {percent(record.right, record.total)}%
                </span>
                <span className={record.right / record.total >= passMark ? "text-success" : "text-destructive"}>
                  {record.right / record.total >= passMark ? <L en="Pass" es="Aprobado" /> : <L en="Not yet" es="Aún no" />}
                </span>
                <span className="text-muted-foreground">
                  {new Date(record.at).toLocaleString(locale === "es" ? "es-MX" : "en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                  {record.timed ? (
                    <>
                      {" · "}
                      <L en="timed" es="con tiempo" />
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}

function Taking({
  taking,
  pick,
  finish,
}: {
  taking: Taking;
  pick: (id: string, option: number) => void;
  finish: () => void;
}) {
  const answered = taking.questions.filter((q) => taking.picked[q.id] !== undefined).length;
  const left = taking.questions.length - answered;
  return (
    <>
      <div className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background/95 px-4 py-3 backdrop-blur">
        <p className="font-mono text-sm" data-testid="exam-progress">
          <L
            en={`${answered} of ${taking.questions.length} answered`}
            es={`${answered} de ${taking.questions.length} respondidas`}
          />
        </p>
        {taking.deadline !== null ? <Countdown deadline={taking.deadline} onTimeUp={finish} /> : null}
      </div>
      <ol className="flex flex-col gap-4">
        {taking.questions.map((question, index) => (
          <li key={question.id} className="rounded-xl border bg-card p-4" data-testid={`exam-question-${question.id}`}>
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 font-medium">
                <span className="mr-2 font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                <L {...question.prompt} />
              </legend>
              {optionOrder(question.id, question.options.length).map((option) => (
                <label key={option} className="flex items-start gap-2 text-sm">
                  <input
                    type="radio"
                    name={`exam-${question.id}`}
                    checked={taking.picked[question.id] === option}
                    onChange={() => pick(question.id, option)}
                    className="mt-0.5 accent-[var(--brand)]"
                  />
                  <span>
                    <L {...question.options[option]} />
                  </span>
                </label>
              ))}
            </fieldset>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={finish}>
          <CheckCircle2 aria-hidden="true" />
          <L en="Finish and grade" es="Terminar y calificar" />
        </Button>
        {left > 0 ? (
          <p className="text-sm text-muted-foreground">
            <L
              en={`${left} unanswered ${left === 1 ? "question counts" : "questions count"} as wrong.`}
              es={`${left} ${left === 1 ? "pregunta sin responder cuenta" : "preguntas sin responder cuentan"} como incorrecta${left === 1 ? "" : "s"}.`}
            />
          </p>
        ) : null}
      </div>
    </>
  );
}

function Countdown({ deadline, onTimeUp }: { deadline: number; onTimeUp: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const timeUp = useRef(onTimeUp);
  useEffect(() => {
    timeUp.current = onTimeUp;
  });
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= deadline) {
        window.clearInterval(id);
        timeUp.current();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [deadline]);
  const seconds = (deadline - now) / 1000;
  return (
    <p className={`flex items-center gap-2 font-mono text-sm ${seconds < 300 ? "text-destructive" : ""}`}>
      <Timer className="size-4" aria-hidden="true" />
      <span className="sr-only">
        <L en="Time left" es="Tiempo restante" />
      </span>
      <span data-testid="exam-timer">{clock(seconds)}</span>
    </p>
  );
}

function Results({
  questions,
  picked,
  result,
  again,
}: {
  questions: PracticeQuestion[];
  picked: Record<string, number>;
  result: ExamResult;
  again: () => void;
}) {
  const missed = questions.filter((q) => picked[q.id] !== q.answer);
  return (
    <>
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5" role="status" data-testid="exam-result">
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-mono text-3xl font-semibold">
            {result.right} / {result.total}
          </span>
          <span className="font-mono text-lg text-muted-foreground">{percent(result.right, result.total)}%</span>
          <span className={`font-medium ${result.passed ? "text-success" : "text-destructive"}`}>
            {result.passed ? (
              <L en="Pass" es="Aprobado" />
            ) : (
              <L en={`Not yet: you need ${passMark * 100}%`} es={`Aún no: necesitas ${passMark * 100}%`} />
            )}
          </span>
        </p>
        <table className="w-full text-sm" data-testid="exam-chapters">
          <caption className="sr-only">
            <L en="Score per chapter" es="Puntaje por capítulo" />
          </caption>
          <thead>
            <tr className="text-left font-mono text-xs text-muted-foreground uppercase">
              <th scope="col" className="py-1 pr-3 font-normal">
                <L en="Chapter" es="Capítulo" />
              </th>
              <th scope="col" className="py-1 pr-3 font-normal">
                <L en="Score" es="Puntaje" />
              </th>
              <th scope="col" className="hidden w-1/3 py-1 font-normal sm:table-cell">
                <span className="sr-only">
                  <L en="Bar" es="Barra" />
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {result.byChapter.map((c) => (
              <tr key={c.chapter} className="border-t">
                <th scope="row" className="py-2 pr-3 text-left font-normal">
                  {c.chapter}. <L {...chapterTitle(c.chapter)} />
                </th>
                <td className="py-2 pr-3 font-mono">
                  {c.right} / {c.total}
                </td>
                <td className="hidden py-2 sm:table-cell">
                  <div className="h-2 rounded-full bg-muted" aria-hidden="true">
                    <div
                      className={`h-2 rounded-full ${c.right / c.total >= passMark ? "bg-success" : "bg-destructive"}`}
                      style={{ width: `${percent(c.right, c.total)}%` }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section aria-labelledby="exam-review" className="flex flex-col gap-3" data-testid="exam-review">
        <h2 id="exam-review" className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          <L en="What to review" es="Qué repasar" />
        </h2>
        {result.review.length === 0 ? (
          <p className="text-sm">
            <L
              en={`Every chapter is at ${passMark * 100}% or more. Next, try the official sample exams on istqb.org.`}
              es={`Todos los capítulos están en ${passMark * 100}% o más. Lo siguiente: los exámenes de muestra oficiales en istqb.org.`}
            />
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {result.review.map((id) => (
              <li key={id}>
                <Link className="text-sm underline underline-offset-4" href={`/dashboard/practice/#chapter-${id}`}>
                  <L en={`Practise chapter ${id}`} es={`Practicar el capítulo ${id}`} />: <L {...chapterTitle(id)} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {missed.length > 0 ? (
        <section aria-labelledby="exam-missed" className="flex flex-col gap-3">
          <h2 id="exam-missed" className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            <L en="The questions you missed" es="Las preguntas que fallaste" />
          </h2>
          <ol className="flex flex-col gap-3">
            {missed.map((q) => (
              <li key={q.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4 text-sm" data-testid="exam-missed">
                <p className="font-medium">
                  <L {...q.prompt} />
                </p>
                <p className="flex items-start gap-2 text-destructive">
                  <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {picked[q.id] === undefined ? (
                    <L en="Not answered" es="Sin responder" />
                  ) : (
                    <span>
                      <L en="Your answer: " es="Tu respuesta: " />
                      <L {...q.options[picked[q.id]]} />
                    </span>
                  )}
                </p>
                <p className="flex items-start gap-2 text-success">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>
                    <L en="Right answer: " es="Respuesta correcta: " />
                    <L {...q.options[q.answer]} />
                  </span>
                </p>
                <p className="text-muted-foreground">
                  <L {...q.explanation} />
                </p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div>
        <Button type="button" variant="outline" onClick={again}>
          <RotateCcw aria-hidden="true" />
          <L en="Take another exam" es="Hacer otro examen" />
        </Button>
      </div>
    </>
  );
}
