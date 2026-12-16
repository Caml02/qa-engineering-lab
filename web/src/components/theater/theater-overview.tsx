"use client";

import Link from "next/link";
import { CheckCircle2, Clapperboard, ExternalLink, PlayCircle, Shuffle, Timer } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Badge } from "@/components/ui/badge";
import { site } from "@/content/site";
import { formatAgo } from "@/lib/monitors";
import { formatDuration, formatPercent, loadTheaterIndex, theaterStats } from "@/lib/theater";
import { L } from "@/components/site/l";
import { useLoaded } from "./use-loaded";

const base = site.theaterDataUrl;

function useTheaterStats() {
  const index = useLoaded("index", () => loadTheaterIndex(base));
  return { state: index.state, stats: index.state === "ready" ? theaterStats(index.value.runs) : null };
}

/** The four key numbers, computed from the recorded Test Theater runs. A dash until a run exists. */
export function TheaterMetrics() {
  const { stats } = useTheaterStats();
  const metrics = [
    {
      id: "pass-rate",
      icon: CheckCircle2,
      label: { en: "Pass rate", es: "Tasa de aprobación" },
      hint: {
        en: "Tests that passed in the latest run, retries included",
        es: "Pruebas que pasaron en la última corrida, con reintentos",
      },
      value: stats?.passRate == null ? null : formatPercent(stats.passRate),
    },
    {
      id: "executed",
      icon: PlayCircle,
      label: { en: "Tests executed", es: "Pruebas ejecutadas" },
      hint: {
        en: "Across the recorded runs kept in Test Theater",
        es: "En las corridas grabadas que guarda Test Theater",
      },
      value: stats ? String(stats.executed) : null,
    },
    {
      id: "flaky",
      icon: Shuffle,
      label: { en: "Flaky tests", es: "Pruebas inestables" },
      hint: {
        en: "Tests in the latest run that passed only after a retry",
        es: "Pruebas de la última corrida que pasaron solo al reintentar",
      },
      value: stats ? String(stats.flaky) : null,
    },
    {
      id: "duration",
      icon: Timer,
      label: { en: "Median duration", es: "Duración mediana" },
      hint: { en: "Median wall time of a recorded suite run", es: "Tiempo mediano de una corrida grabada de la suite" },
      value: stats ? formatDuration(stats.medianMs) : null,
    },
  ];

  return (
    <section aria-labelledby="key-metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <h2 id="key-metrics" className="sr-only">
        <L en="Key metrics" es="Métricas clave" />
      </h2>
      {metrics.map((metric) => (
        <MetricCard
          key={metric.id}
          icon={metric.icon}
          label={<L {...metric.label} />}
          hint={<L {...metric.hint} />}
          value={metric.value}
        />
      ))}
    </section>
  );
}

/** The newest recorded run, with a link to replay it. */
export function LatestRun() {
  const { state, stats } = useTheaterStats();

  if (state === "loading") {
    return (
      <div role="status" className="h-28 animate-pulse rounded-xl border bg-card/60">
        <span className="sr-only">
          <L en="Loading recorded runs" es="Cargando corridas grabadas" />
        </span>
      </div>
    );
  }

  if (!stats) {
    return (
      <EmptyState
        icon={PlayCircle}
        title={<L en="No recorded runs yet" es="Aún no hay corridas grabadas" />}
        description={
          <L
            en="The first suite runs in CI and its recordings are published here."
            es="La primera suite corre en el CI y sus grabaciones se publican aquí."
          />
        }
        phase={3}
        className="py-10"
      />
    );
  }

  const { latest } = stats;
  const { passed, failed, flaky } = latest.totals;
  const passedRun = latest.status === "pass";

  return (
    <div className="flex flex-col gap-4" data-testid="latest-run">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={passedRun ? "success" : "danger"}>
          {passedRun ? <L en="Passed" es="Pasó" /> : <L en="Failed" es="Falló" />}
        </Badge>
        <p className="text-sm">
          <L en="Latest run" es="Última corrida" />{" "}
          <time dateTime={latest.startedAt} title={latest.startedAt} className="text-muted-foreground">
            <L {...formatAgo(latest.startedAt, new Date())} />
          </time>
        </p>
      </div>
      <p className="font-mono text-sm text-muted-foreground">
        <L
          en={`${passed} passed · ${failed} failed · ${flaky} flaky · ${formatDuration(latest.durationMs)} · Playwright ${latest.playwright}`}
          es={`${passed} pasaron · ${failed} fallaron · ${flaky} inestables · ${formatDuration(latest.durationMs)} · Playwright ${latest.playwright}`}
        />
      </p>
      <div className="flex flex-wrap gap-4 text-sm">
        <Link
          href="/dashboard/runs/"
          className="inline-flex items-center gap-1.5 font-medium text-brand underline-offset-4 hover:underline"
        >
          <Clapperboard className="size-4" aria-hidden="true" />
          <L en="Watch the recording" es="Ver la grabación" />
        </Link>
        {latest.runner.runUrl ? (
          <a
            href={latest.runner.runUrl}
            className="inline-flex items-center gap-1.5 text-muted-foreground underline-offset-4 hover:underline"
          >
            <L en="CI run" es="Corrida en el CI" />
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
