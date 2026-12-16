"use client";

import Link from "next/link";
import { ListChecks } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { site } from "@/content/site";
import { formatAgo } from "@/lib/monitors";
import { formatDuration, loadTheaterIndex, loadTheaterRun, outcomeLabel, outcomeVariant } from "@/lib/theater";
import { L } from "@/components/site/l";
import { useLoaded } from "./use-loaded";

const base = site.theaterDataUrl;

/** Every test in the recorded suite with its latest result, in the order the suite runs them. */
export function TestCatalog() {
  const index = useLoaded("index", () => loadTheaterIndex(base));
  const latest = index.state === "ready" ? index.value.runs[0] : undefined;
  const run = useLoaded(latest?.id ?? null, () => loadTheaterRun(base, latest?.id ?? ""));

  if (index.state === "loading" || (latest && run.state === "loading")) {
    return (
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">
          <L en="Loading the test catalog" es="Cargando el catálogo de pruebas" />
        </span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl border bg-card/60" aria-hidden="true" />
        ))}
      </div>
    );
  }

  if (!latest || run.state !== "ready") {
    return (
      <EmptyState
        icon={ListChecks}
        phase={3}
        title={<L en="No results yet" es="Aún no hay resultados" />}
        description={
          <L
            en="The catalog lists each test of the recorded suite once a Test Theater run is published."
            es="El catálogo muestra cada prueba de la suite grabada cuando se publica una corrida de Test Theater."
          />
        }
      />
    );
  }

  const tests = run.value.tests;
  const files = [...new Set(tests.map((test) => test.file))];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        <L
          en={`${tests.length} ${tests.length === 1 ? "test" : "tests"} in the Lab Shop suite. Latest result from the run recorded `}
          es={`${tests.length} ${tests.length === 1 ? "prueba" : "pruebas"} en la suite de Lab Shop. Último resultado de la corrida grabada `}
        />
        <time dateTime={latest.startedAt} title={latest.startedAt}>
          <L {...formatAgo(latest.startedAt, new Date())} />
        </time>
        .{" "}
        <Link href="/dashboard/runs/" className="text-brand underline underline-offset-4">
          <L en="Watch the recordings" es="Ver las grabaciones" />
        </Link>
      </p>
      {files.map((file) => (
        <section key={file} aria-labelledby={`file-${file}`} className="flex flex-col gap-2">
          <h2 id={`file-${file}`} className="font-mono text-sm font-medium">
            {file}
          </h2>
          <ul className="flex flex-col divide-y rounded-xl border bg-card" data-testid="test-catalog">
            {tests
              .filter((test) => test.file === file)
              .map((test) => (
                <li key={test.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="text-sm font-medium">{test.title}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {[...test.path, `${test.file}:${test.line}`].join(" › ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {formatDuration(test.durationMs)}
                    </span>
                    <Badge variant={outcomeVariant[test.outcome]}>
                      <L {...outcomeLabel[test.outcome]} />
                    </Badge>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
