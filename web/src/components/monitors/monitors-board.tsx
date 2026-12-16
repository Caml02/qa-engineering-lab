"use client";

import { Radar } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { site } from "@/content/site";
import { formatAgo } from "@/lib/monitors";
import { MonitorCard } from "./monitor-card";
import { useMonitorData } from "./use-monitor-data";
import { L } from "@/components/site/l";

export function MonitorsBoard() {
  const data = useMonitorData();

  if (data.state === "loading") {
    return (
      <div role="status" aria-live="polite" className="grid gap-4 lg:grid-cols-2">
        <span className="sr-only">
          <L en="Loading monitor results" es="Cargando resultados de los monitores" />
        </span>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-72 animate-pulse rounded-xl border bg-card/60" aria-hidden="true" />
        ))}
      </div>
    );
  }

  if (data.state !== "ready" || data.snapshot.monitors.length === 0) {
    const invalid = data.state === "invalid";
    return (
      <EmptyState
        icon={Radar}
        title={
          invalid ? (
            <L en="Monitor results could not be read" es="No se pudieron leer los resultados de los monitores" />
          ) : (
            <L en="No monitor results yet" es="Aún no hay resultados de monitores" />
          )
        }
        description={
          invalid ? (
            <L
              en={`${data.reason} Nothing is shown rather than showing data that may be wrong.`}
              es="El archivo de resultados no tiene el formato esperado. No se muestra nada antes que mostrar datos que podrían estar mal."
            />
          ) : (
            <L
              en="Results are published by a scheduled GitHub Actions workflow every three hours and appear here after its first run."
              es="Un workflow programado de GitHub Actions publica los resultados cada tres horas, y aparecen aquí después de su primera corrida."
            />
          )
        }
        phase={2}
      />
    );
  }

  const { snapshot } = data;
  const now = new Date();
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        <L en="Updated" es="Actualizado" />{" "}
        <time dateTime={snapshot.generatedAt}>
          <L {...formatAgo(snapshot.generatedAt, now)} />
        </time>{" "}
        <L en="by the" es="por el" />{" "}
        <a href={site.monitorWorkflowUrl} className="text-brand underline underline-offset-4">
          <L en="Live Monitors workflow" es="workflow de monitores" />
        </a>
        .{" "}
        <L
          en="Prices are reference data from each source, not trading quotes."
          es="Los precios son datos de referencia de cada fuente, no cotizaciones para operar."
        />
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {snapshot.monitors.map((entry) => (
          <MonitorCard key={entry.monitor.id} entry={entry} now={now} />
        ))}
      </div>
    </div>
  );
}
