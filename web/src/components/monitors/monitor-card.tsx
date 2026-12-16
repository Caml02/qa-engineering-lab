import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import type { MonitorsSnapshot } from "@qa-lab/results";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatAgo, formatPercent, formatValue, monitorText, statusLabel, statusVariant } from "@/lib/monitors";
import { Sparkline } from "./sparkline";
import { L } from "@/components/site/l";

type Entry = MonitorsSnapshot["monitors"][number];

export function MonitorCard({ entry, now }: { entry: Entry; now: Date }) {
  const { monitor, latest, stats, recent } = entry;
  const observation = latest.observation;
  const unit = observation?.unit ?? "";
  const headingId = `monitor-${monitor.id}`;
  const passedCount = latest.assertions.filter((a) => a.passed).length;

  return (
    <Card aria-labelledby={headingId} role="article" data-testid={`monitor-${monitor.id}`}>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardTitle id={headingId} className="text-base">
            <L {...monitorText(monitor.id, "name", monitor.name)} />
          </CardTitle>
          <CardDescription>
            <L {...monitorText(monitor.id, "description", monitor.description)} />
          </CardDescription>
        </div>
        <Badge variant={statusVariant[latest.status]}>
          <L {...statusLabel[latest.status]} />
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {observation ? (
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-muted-foreground">
              <L {...monitorText(monitor.id, "label", observation.label)} />
            </p>
            <p className="text-2xl font-semibold tabular-nums">{formatValue(observation.value, unit)}</p>
            {observation.detail ? <p className="text-xs text-muted-foreground">{observation.detail}</p> : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {latest.status === "error" ? (
              <L
                en={`The last check could not reach the source: ${latest.error ?? "unknown error"}.`}
                es={`La última revisión no pudo llegar a la fuente: ${latest.error ?? "error desconocido"}.`}
              />
            ) : (
              <L en="The last check did not return a usable value." es="La última revisión no devolvió un valor útil." />
            )}
          </p>
        )}

        <Sparkline
          points={recent}
          label={{ en: `Values from the last ${recent.length} checks`, es: `Valores de las últimas ${recent.length} revisiones` }}
          format={(value) => formatValue(value, unit)}
        />

        <dl className="grid grid-cols-3 gap-2 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">
              <L en="Pass rate" es="Tasa de aprobación" />
            </dt>
            <dd className="font-medium tabular-nums">{formatPercent(stats.passRate)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              <L en="Median response" es="Respuesta mediana" />
            </dt>
            <dd className="font-medium tabular-nums">{stats.p50Ms === null ? "—" : `${stats.p50Ms} ms`}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              <L en="Checks" es="Revisiones" />
            </dt>
            <dd className="font-medium tabular-nums">{stats.checks}</dd>
          </div>
        </dl>

        <details className="group rounded-lg border px-3 py-2 text-sm">
          <summary className="cursor-pointer select-none font-medium">
            <L
              en={`Assertions in the last check (${passedCount}/${latest.assertions.length} passed)`}
              es={`Aserciones de la última revisión (${passedCount}/${latest.assertions.length} pasaron)`}
            />
          </summary>
          <p className="mt-2 text-xs text-muted-foreground" data-l="es" lang="es">
            Las aserciones se muestran tal como se registraron, en inglés.
          </p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {latest.assertions.map((assertion) => (
              <li key={assertion.name} className="flex items-start gap-2">
                {assertion.passed ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                )}
                <span>
                  <span className="sr-only">
                    {assertion.passed ? <L en="Passed: " es="Pasó: " /> : <L en="Failed: " es="Falló: " />}
                  </span>
                  {assertion.name}
                  {!assertion.passed && (assertion.expected || assertion.actual) ? (
                    <span className="block text-xs text-muted-foreground">
                      Expected {assertion.expected ?? "—"}, got {assertion.actual ?? "—"}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            <L en="Checked" es="Revisado" />{" "}
            <time dateTime={latest.startedAt} title={latest.startedAt}>
              <L {...formatAgo(latest.startedAt, now)} />
            </time>
            {latest.httpStatus !== null ? ` · HTTP ${latest.httpStatus} in ${latest.durationMs} ms` : null}
          </span>
          <span className="flex gap-3">
            {latest.runner.runUrl ? (
              <a href={latest.runner.runUrl} className="underline-offset-4 hover:text-foreground hover:underline">
                <L en="CI run" es="Corrida en CI" />
              </a>
            ) : null}
            <a href={monitor.source.url} className="inline-flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline">
              <L en={`Source: ${monitor.source.name}`} es={`Fuente: ${monitor.source.name}`} />
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
