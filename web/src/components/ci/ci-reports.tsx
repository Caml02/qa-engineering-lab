"use client";

import { ExternalLink, FileText } from "lucide-react";
import type { CiRun } from "@qa-lab/results";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { L } from "@/components/site/l";
import {
  countsLine,
  jobLabel,
  jobOutcomeLabel,
  jobOutcomeVariant,
  runUrl,
  runVerdict,
  runVerdictLabel,
  runVerdictVariant,
  shortSha,
  suiteLabel,
} from "@/lib/ci";
import { formatAgo } from "@/lib/monitors";
import { formatDuration } from "@/lib/theater";
import { CiEmpty, CiLoading } from "./ci-states";
import { useCiIndex } from "./use-ci-index";

/** The newest CI run on main: each job, each suite with its packages or browsers, and what failed. */
export function CiReports() {
  const index = useCiIndex();
  if (index.state === "loading")
    return <CiLoading label={{ en: "Loading CI results", es: "Cargando resultados del CI" }} />;
  const run = index.state === "ready" ? index.value.runs[0] : undefined;
  if (!run) return <CiEmpty icon={FileText} />;
  return <LatestCiRun run={run} />;
}

function LatestCiRun({ run }: { run: CiRun }) {
  const url = runUrl(run);
  return (
    <div className="flex flex-col gap-6" data-testid="ci-report">
      <section className="flex flex-col gap-3 rounded-xl border bg-card p-4" aria-labelledby="ci-latest">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="ci-latest" className="font-medium">
            <L en="Latest run on main" es="Última corrida en main" />
          </h2>
          <Badge variant={runVerdictVariant[runVerdict(run)]}>
            <L {...runVerdictLabel[runVerdict(run)]} />
          </Badge>
          <time dateTime={run.startedAt} title={run.startedAt} className="text-sm text-muted-foreground">
            <L {...formatAgo(run.startedAt, new Date())} />
          </time>
        </div>
        <p className="text-sm">
          <CommitLink run={run} /> {run.commit.message}
        </p>
        <ul className="flex flex-wrap gap-2">
          {run.jobs.map((job) => (
            <li key={job.name}>
              <Badge variant={jobOutcomeVariant[job.outcome]}>
                <L {...(jobLabel[job.name] ?? { en: job.name, es: job.name })} />
                {": "}
                <L {...jobOutcomeLabel[job.outcome]} />
              </Badge>
            </li>
          ))}
        </ul>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-brand underline underline-offset-4"
          >
            <L
              en="Open the CI run: logs, HTML report and artifacts"
              es="Abrir la corrida del CI: logs, reporte HTML y artefactos"
            />
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </section>

      {run.suites.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          <L
            en="This run stopped before any test report was written. The job results above say where."
            es="Esta corrida se detuvo antes de escribir un reporte de pruebas. Los resultados de los jobs de arriba dicen dónde."
          />
        </p>
      ) : null}

      {run.suites.map((suite) => (
        <Card key={suite.id} data-testid={`ci-suite-${suite.id}`}>
          <CardHeader>
            <CardTitle>
              <L {...suiteLabel[suite.id]} />
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              <L {...countsLine(suite.totals)} /> · {formatDuration(suite.durationMs)}
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground">
                  <tr>
                    <th scope="col" className="py-1 pr-4 font-medium">
                      {suite.id === "unit" ? <L en="Package" es="Paquete" /> : <L en="Browser" es="Navegador" />}
                    </th>
                    <th scope="col" className="py-1 pr-4 text-right font-medium">
                      <L en="Passed" es="Pasaron" />
                    </th>
                    <th scope="col" className="py-1 pr-4 text-right font-medium">
                      <L en="Failed" es="Fallaron" />
                    </th>
                    <th scope="col" className="py-1 pr-4 text-right font-medium">
                      <L en="Flaky" es="Inestables" />
                    </th>
                    <th scope="col" className="py-1 text-right font-medium">
                      <L en="Skipped" es="Omitidas" />
                    </th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {suite.groups.map((group) => (
                    <tr key={group.name} className="border-t">
                      <th scope="row" className="py-1.5 pr-4 text-left font-mono font-normal">
                        {group.name}
                      </th>
                      <td className="py-1.5 pr-4 text-right">{group.passed}</td>
                      <td
                        className={`py-1.5 pr-4 text-right ${group.failed > 0 ? "font-semibold text-destructive" : ""}`}
                      >
                        {group.failed}
                      </td>
                      <td className="py-1.5 pr-4 text-right">{group.flaky}</td>
                      <td className="py-1.5 text-right">{group.skipped}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {suite.failures.length > 0 ? (
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium">
                  <L en="Failed tests" es="Pruebas que fallaron" />
                </h3>
                <ul className="flex flex-col gap-1 font-mono text-xs" data-testid="ci-failures">
                  {suite.failures.map((failure) => (
                    <li key={failure}>{failure}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function CommitLink({ run }: { run: CiRun }) {
  const sha = shortSha(run.commit.sha);
  return run.commit.url ? (
    <a
      href={run.commit.url}
      target="_blank"
      rel="noreferrer"
      className="font-mono text-brand underline underline-offset-4"
    >
      {sha}
    </a>
  ) : (
    <span className="font-mono">{sha}</span>
  );
}
