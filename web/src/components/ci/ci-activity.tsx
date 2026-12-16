"use client";

import { Activity, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  suiteLabel,
} from "@/lib/ci";
import { formatAgo } from "@/lib/monitors";
import { CiEmpty, CiLoading } from "./ci-states";
import { CommitLink } from "./ci-reports";
import { useCiIndex } from "./use-ci-index";

/** Every kept CI run on main, newest first: the commit, how each job ended and the test counts. */
export function CiActivity() {
  const index = useCiIndex();
  if (index.state === "loading")
    return <CiLoading label={{ en: "Loading CI activity", es: "Cargando la actividad del CI" }} />;
  const runs = index.state === "ready" ? index.value.runs : [];
  if (runs.length === 0) return <CiEmpty icon={Activity} />;
  const now = new Date();

  return (
    <ol className="flex flex-col divide-y rounded-xl border bg-card" data-testid="ci-activity">
      {runs.map((run) => {
        const url = runUrl(run);
        return (
          <li key={run.id} className="flex flex-col gap-2 px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={runVerdictVariant[runVerdict(run)]}>
                <L {...runVerdictLabel[runVerdict(run)]} />
              </Badge>
              <p className="min-w-0 flex-1 text-sm">
                <CommitLink run={run} /> <span className="font-medium">{run.commit.message}</span>
              </p>
              <time dateTime={run.startedAt} title={run.startedAt} className="text-xs text-muted-foreground">
                <L {...formatAgo(run.startedAt, now)} />
              </time>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {run.jobs.map((job) => (
                <Badge key={job.name} variant={jobOutcomeVariant[job.outcome]}>
                  <L {...(jobLabel[job.name] ?? { en: job.name, es: job.name })} />
                  {": "}
                  <L {...jobOutcomeLabel[job.outcome]} />
                </Badge>
              ))}
              {run.suites.map((suite) => (
                <span key={suite.id}>
                  <L {...suiteLabel[suite.id]} />: <L {...countsLine(suite.totals)} />
                </span>
              ))}
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-brand underline underline-offset-4"
                >
                  <L en="CI run" es="Corrida del CI" />
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
