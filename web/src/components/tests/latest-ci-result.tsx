"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { CiFailure, CiRun } from "@qa-lab/results";
import { Badge } from "@/components/ui/badge";
import { L } from "@/components/site/l";
import { useCiIndex } from "@/components/ci/use-ci-index";
import { inventory } from "@/content/tests/inventory";
import { countsLine, runUrl, runVerdict, runVerdictLabel, runVerdictVariant, shortSha, suiteLabel } from "@/lib/ci";
import { formatAgo } from "@/lib/monitors";
import { caseResult, tallyResults, unclaimedFailures } from "@/lib/test-results";

/** The newest CI run on main, read from the published evidence: what ran, what passed, what failed and why. */
export function LatestCiResult() {
  const index = useCiIndex();
  return (
    <section aria-labelledby="ci-latest-title" className="flex flex-col gap-4 rounded-xl border bg-card p-5" data-testid="ci-latest">
      <div className="flex flex-col gap-1">
        <h2 id="ci-latest-title" className="font-medium">
          <L en="Last CI run" es="Última corrida del CI" />
        </h2>
        <p className="text-sm text-muted-foreground">
          <L
            en="CI runs every automated test on each push to main and publishes the result here. Nothing on this card is typed by hand."
            es="El CI corre cada prueba automática en cada push a main y publica aquí el resultado. Nada en esta tarjeta se escribe a mano."
          />
        </p>
      </div>
      {index.state === "loading" ? (
        <p className="text-sm text-muted-foreground">
          <L en="Loading the last CI run…" es="Cargando la última corrida del CI…" />
        </p>
      ) : index.state === "ready" && index.value.runs[0] ? (
        <RunResult run={index.value.runs[0]} />
      ) : (
        <p className="text-sm text-muted-foreground" data-testid="ci-latest-empty">
          <L
            en="CI has not published a run yet, so there are no results to show."
            es="El CI aún no publica una corrida, así que no hay resultados que mostrar."
          />
        </p>
      )}
    </section>
  );
}

function RunResult({ run }: { run: CiRun }) {
  const verdict = runVerdict(run);
  const tally = tallyResults(inventory, run);
  const claimed = inventory.flatMap((entry) => {
    const result = caseResult(entry, run);
    return result.state === "failed" ? result.failures.map((failure) => ({ id: entry.id, failure })) : [];
  });
  const stray = unclaimedFailures(inventory, run).map((failure) => ({ id: null, failure }));
  // Runs published before failure reasons existed only have titles.
  const titlesOnly = run.suites.some((suite) => !suite.details && suite.failures.length > 0);
  const url = runUrl(run);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Badge variant={runVerdictVariant[verdict]}>
          <L {...runVerdictLabel[verdict]} />
        </Badge>
        <time dateTime={run.startedAt} title={run.startedAt} className="text-muted-foreground">
          <L {...formatAgo(run.startedAt, new Date())} />
        </time>
        <span className="min-w-0 truncate">
          {run.commit.url ? (
            <a href={run.commit.url} className="font-mono underline-offset-4 hover:underline">
              {shortSha(run.commit.sha)}
            </a>
          ) : (
            <span className="font-mono">{shortSha(run.commit.sha)}</span>
          )}{" "}
          {run.commit.message}
        </span>
      </div>

      <dl className="grid grid-cols-3 gap-3" data-testid="ci-latest-cases">
        {[
          { id: "passed", label: { en: "Cases passed", es: "Casos que pasaron" }, value: tally.passed, tone: "text-success" },
          { id: "failed", label: { en: "Cases failed", es: "Casos que fallaron" }, value: tally.failed, tone: tally.failed ? "text-destructive" : "" },
          { id: "unknown", label: { en: "No result", es: "Sin resultado" }, value: tally.unknown, tone: "" },
        ].map((item) => (
          <div key={item.id} className="flex flex-col gap-1 rounded-lg border bg-background/60 p-3" data-testid={`cases-${item.id}`}>
            <dt className="text-xs text-muted-foreground">
              <L {...item.label} />
            </dt>
            <dd className={`text-2xl font-semibold tabular-nums ${item.tone}`}>{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        <L
          en={`${tally.manual} manual cases and ${tally.scheduled} scheduled API monitors are not part of CI. Each browser test runs on desktop and on a phone, so CI runs more checks than there are cases:`}
          es={`${tally.manual} casos manuales y ${tally.scheduled} monitores de API programados no son parte del CI. Cada prueba de navegador corre en escritorio y en teléfono, así que el CI corre más revisiones que casos:`}
        />
      </p>
      <ul className="flex flex-col gap-1 text-sm" data-testid="ci-latest-suites">
        {run.suites.map((suite) => (
          <li key={suite.id} className="flex flex-wrap gap-x-2">
            <span className="font-medium">
              <L {...suiteLabel[suite.id]} />:
            </span>
            <span className="tabular-nums">
              <L {...countsLine(suite.totals)} />
            </span>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">
          <L en="What failed and why" es="Qué falló y por qué" />
        </h3>
        {claimed.length + stray.length === 0 && !titlesOnly ? (
          <p className="text-sm text-success" data-testid="ci-latest-nothing-failed">
            <L en="Nothing failed in this run." es="Nada falló en esta corrida." />
          </p>
        ) : (
          <ul className="flex flex-col gap-2" data-testid="ci-latest-failures">
            {[...claimed, ...stray].map(({ id, failure }) => (
              <FailureItem key={`${id}-${failure.title}`} id={id} failure={failure} />
            ))}
            {titlesOnly &&
              run.suites.flatMap((suite) =>
                suite.details ? [] : suite.failures.map((title) => <FailureItem key={title} id={null} failure={{ title, file: "", reason: "" }} />),
              )}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <Link href="/dashboard/reports/" className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline">
          <L en="Open the full report" es="Abrir el reporte completo" />
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        {url && (
          <a href={url} className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline">
            <L en="Open the CI run on GitHub" es="Abrir la corrida del CI en GitHub" />
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}

function FailureItem({ id, failure }: { id: string | null; failure: CiFailure }) {
  return (
    <li className="flex flex-col gap-1 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
      <span className="font-medium">
        {id && <span className="mr-2 font-mono text-xs text-destructive">{id}</span>}
        {failure.title}
      </span>
      {failure.reason ? (
        <span>
          <L en="Why: " es="Por qué: " />
          <span className="font-mono text-xs">{failure.reason}</span>
        </span>
      ) : (
        <span className="text-muted-foreground">
          <L en="This older run did not keep the reason." es="Esta corrida anterior no guardó la razón." />
        </span>
      )}
      {failure.file && <span className="font-mono text-xs text-muted-foreground">{failure.file}</span>}
    </li>
  );
}
