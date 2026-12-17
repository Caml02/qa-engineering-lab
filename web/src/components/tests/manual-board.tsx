"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { L } from "@/components/site/l";
import { manualCases, manualMarks, tallyMarks, type ManualMark } from "@/content/tests/manual-cases";
import { areaLabel } from "@/content/tests/types";
import type { Text } from "@/lib/i18n";
import { useManualMarks } from "./use-manual-marks";

const markLabel: Record<ManualMark, Text> = {
  passed: { en: "Passed", es: "Pasó" },
  failed: { en: "Failed", es: "Falló" },
  blocked: { en: "Blocked", es: "Bloqueada" },
};

const markStyle: Record<ManualMark, string> = {
  passed: "aria-pressed:border-success aria-pressed:bg-success/15 aria-pressed:text-success",
  failed: "aria-pressed:border-destructive aria-pressed:bg-destructive/15 aria-pressed:text-destructive",
  blocked: "aria-pressed:border-warning aria-pressed:bg-warning/15 aria-pressed:text-warning",
};

/** The manual test cases, each markable as passed, failed or blocked in this browser. */
export function ManualBoard() {
  const { marks, mark, clear } = useManualMarks();
  const tally = tallyMarks(marks);
  const run = manualCases.length - tally.notRun;
  return (
    <div className="flex flex-col gap-5">
      <section
        aria-labelledby="manual-tally-title"
        className="sticky top-14 z-10 flex flex-col gap-3 rounded-xl border bg-card/95 p-4 backdrop-blur"
      >
        <h2 id="manual-tally-title" className="font-medium">
          <L en="Your manual run" es="Tu corrida manual" />
        </h2>
        <p className="text-sm" data-testid="manual-tally" aria-live="polite">
          <L
            en={`${run} of ${manualCases.length} run: ${tally.passed} passed, ${tally.failed} failed, ${tally.blocked} blocked.`}
            es={`${run} de ${manualCases.length} hechas: ${tally.passed} pasaron, ${tally.failed} fallaron, ${tally.blocked} bloqueadas.`}
          />
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>
            <L en="Saved only in this browser." es="Se guarda solo en este navegador." />
          </span>
          {run > 0 && (
            <button type="button" onClick={clear} className="rounded-md border px-2 py-1 text-foreground hover:bg-accent">
              <L en="Clear my marks" es="Borrar mis marcas" />
            </button>
          )}
        </div>
      </section>

      <ol className="flex flex-col gap-4">
        {manualCases.map((test) => {
          const current = marks[test.id];
          return (
            <li key={test.id} id={test.id} className="scroll-mt-40">
              <article aria-labelledby={`${test.id}-title`} className="flex flex-col gap-3 rounded-xl border bg-card p-4" data-testid={`manual-${test.id}`}>
                <div className="flex flex-col gap-1">
                  <p className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className="font-mono">{test.id}</span>
                    <span>
                      <L {...areaLabel[test.area]} />
                    </span>
                  </p>
                  <h3 id={`${test.id}-title`} className="font-medium">
                    <L {...test.title} />
                  </h3>
                </div>
                <dl className="grid gap-3 text-sm md:grid-cols-[8rem_1fr]">
                  <dt className="font-medium text-muted-foreground">
                    <L en="Before you start" es="Antes de empezar" />
                  </dt>
                  <dd>
                    <L {...test.setup} />
                  </dd>
                  <dt className="font-medium text-muted-foreground">
                    <L en="Steps" es="Pasos" />
                  </dt>
                  <dd>
                    <ol className="list-decimal space-y-1 pl-5">
                      {test.steps.map((step) => (
                        <li key={step.en}>
                          <L {...step} />
                        </li>
                      ))}
                    </ol>
                  </dd>
                  <dt className="font-medium text-muted-foreground">
                    <L en="Expected result" es="Resultado esperado" />
                  </dt>
                  <dd>
                    <L {...test.expected} />
                  </dd>
                  <dt className="font-medium text-muted-foreground">
                    <L en="Also automated" es="También automática" />
                  </dt>
                  <dd className="flex flex-wrap gap-2">
                    {test.automatedBy.map((id) => (
                      <Link key={id} href={`/dashboard/tests/#${id}`} className="font-mono text-brand underline-offset-4 hover:underline">
                        {id}
                      </Link>
                    ))}
                  </dd>
                </dl>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                  <Link href={test.page} className="inline-flex items-center gap-1 text-sm font-medium text-brand underline-offset-4 hover:underline">
                    <L en="Open the page to test" es="Abrir la página a probar" />
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <div role="group" aria-labelledby={`${test.id}-title`} className="flex gap-2">
                    {manualMarks.map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={current === value}
                        onClick={() => mark(test.id, value)}
                        className={`rounded-md border px-3 py-1.5 text-sm transition-colors hover:bg-accent ${markStyle[value]}`}
                      >
                        <L {...markLabel[value]} />
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
