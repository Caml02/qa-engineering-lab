"use client";

import { useEffect, useState } from "react";
import { Clapperboard, ExternalLink } from "lucide-react";
import type { TheaterRunSummary } from "@qa-lab/results";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { site } from "@/content/site";
import { formatAgo } from "@/lib/monitors";
import {
  formatDuration,
  loadTheaterIndex,
  loadTheaterRun,
  orderTests,
  outcomeLabel,
  outcomeVariant,
} from "@/lib/theater";
import { cn } from "@/lib/utils";
import { L } from "@/components/site/l";
import { useLocale } from "@/components/site/use-preferences";
import { TestDetail } from "./test-detail";
import { useLoaded } from "./use-loaded";

const base = site.theaterDataUrl;

function Loading({ label }: { label: { en: string; es: string } }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <span className="sr-only">
        <L {...label} />
      </span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl border bg-card/60" aria-hidden="true" />
      ))}
    </div>
  );
}

function Totals({ run }: { run: TheaterRunSummary }) {
  const { passed, failed, flaky, skipped } = run.totals;
  return (
    <span className="font-mono text-xs text-muted-foreground">
      <L
        en={`${passed} passed · ${failed} failed · ${flaky} flaky${skipped ? ` · ${skipped} skipped` : ""}`}
        es={`${passed} pasaron · ${failed} fallaron · ${flaky} inestables${skipped ? ` · ${skipped} omitidas` : ""}`}
      />
    </span>
  );
}

export function TheaterBoard() {
  const { locale } = useLocale();
  const index = useLoaded("index", () => loadTheaterIndex(base));
  const runs = index.state === "ready" ? index.value.runs : [];
  const [chosenRun, setChosenRun] = useState<string | null>(null);
  // ?run=<id> opens a given run, e.g. the one a visitor just started with Run it yourself.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("run");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the address bar after hydration
    if (wanted && /^[a-z0-9-]+$/.test(wanted)) setChosenRun(wanted);
  }, []);
  const runId = (chosenRun && runs.some((r) => r.id === chosenRun) ? chosenRun : null) ?? runs[0]?.id ?? null;
  const run = useLoaded(runId, () => loadTheaterRun(base, runId ?? ""));
  const [chosenTest, setChosenTest] = useState<string | null>(null);

  if (index.state === "loading")
    return <Loading label={{ en: "Loading recorded runs", es: "Cargando corridas grabadas" }} />;

  if (index.state !== "ready" || runs.length === 0) {
    const invalid = index.state === "invalid";
    return (
      <EmptyState
        icon={Clapperboard}
        phase={3}
        title={
          invalid ? (
            <L en="The recorded runs could not be read" es="No se pudieron leer las corridas grabadas" />
          ) : (
            <L en="No recorded runs yet" es="Aún no hay corridas grabadas" />
          )
        }
        description={
          <L
            en="The Test Theater workflow records the Lab Shop suite with video and trace, and its runs appear here after the first one is published."
            es="El workflow de Test Theater graba la suite de Lab Shop con video y trace, y sus corridas aparecen aquí cuando se publica la primera."
          />
        }
      />
    );
  }

  const tests = run.state === "ready" ? orderTests(run.value.tests) : [];
  const test = tests.find((t) => t.id === chosenTest) ?? tests[0];

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="runs-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="runs-heading" className="text-sm font-medium">
            <L en="Recorded runs" es="Corridas grabadas" />
          </h2>
          <a href={site.theaterWorkflowUrl} className="text-xs text-brand underline underline-offset-4">
            <L en="Test Theater workflow" es="Workflow de Test Theater" />
          </a>
        </div>
        <ul className="flex gap-2 overflow-x-auto pb-1" data-testid="run-list">
          {runs.map((summary) => {
            const selected = summary.id === runId;
            return (
              <li key={summary.id} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={selected}
                  data-testid={`run-${summary.id}`}
                  onClick={() => {
                    setChosenRun(summary.id);
                    setChosenTest(null);
                  }}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-lg border px-3 py-2 text-left hover:bg-accent",
                    selected && "border-primary bg-accent",
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <span
                      className={cn("size-2 rounded-full", summary.status === "pass" ? "bg-success" : "bg-destructive")}
                      aria-hidden="true"
                    />
                    <time dateTime={summary.startedAt} title={summary.startedAt}>
                      <L {...formatAgo(summary.startedAt, new Date())} />
                    </time>
                    <span className="sr-only">
                      {summary.status === "pass" ? <L en="(passed)" es="(pasó)" /> : <L en="(failed)" es="(falló)" />}
                    </span>
                  </span>
                  <Totals run={summary} />
                  {summary.trigger === "visitor" ? (
                    <Badge variant="outline">
                      <L en="Started by a visitor" es="Lanzada por un visitante" />
                    </Badge>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {run.state === "loading" ? (
        <Loading label={{ en: "Loading the run", es: "Cargando la corrida" }} />
      ) : run.state !== "ready" ? (
        <p role="status" className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          <L en="This run could not be loaded." es="No se pudo cargar esta corrida." />
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <section aria-labelledby="tests-heading" className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 id="tests-heading" className="text-sm font-medium">
                <L en="Tests in this run" es="Pruebas de esta corrida" />
              </h2>
              <p className="text-xs text-muted-foreground">
                {formatDuration(run.value.durationMs)} · Playwright {run.value.playwright}
                {run.value.runner.runUrl ? (
                  <>
                    {" · "}
                    <a
                      href={run.value.runner.runUrl}
                      className="inline-flex items-center gap-1 text-brand underline underline-offset-4"
                    >
                      <L en="CI run" es="Corrida en CI" />
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </>
                ) : null}
              </p>
            </div>
            <ul className="flex flex-col gap-1.5" aria-label={locale === "es" ? "Pruebas" : "Tests"}>
              {tests.map((t) => {
                const selected = t.id === test?.id;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      data-testid={`test-${t.id}`}
                      onClick={() => setChosenTest(t.id)}
                      className={cn(
                        "flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm hover:bg-accent",
                        selected && "border-primary bg-accent",
                      )}
                    >
                      <Badge variant={outcomeVariant[t.outcome]} className="shrink-0">
                        <L {...outcomeLabel[t.outcome]} />
                      </Badge>
                      <span className="min-w-0 flex-1 break-words">{t.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
          {test ? <TestDetail base={base} runId={run.value.id} test={test} /> : null}
        </div>
      )}
    </div>
  );
}
