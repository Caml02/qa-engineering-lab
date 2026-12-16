import type { Metadata } from "next";
import { CheckCircle2, PlayCircle, Shuffle, Timer } from "lucide-react";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { MetricCard } from "@/components/dashboard/metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { MonitorsSummary } from "@/components/monitors/monitors-summary";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { L } from "@/components/site/l";

export const metadata: Metadata = { title: "Overview" };

const metrics = [
  { id: "pass-rate", label: { en: "Pass rate", es: "Tasa de aprobación" }, icon: CheckCircle2, hint: { en: "Share of tests that passed in the latest run", es: "Porcentaje de pruebas que pasaron en la última corrida" } },
  { id: "executed", label: { en: "Tests executed", es: "Pruebas ejecutadas" }, icon: PlayCircle, hint: { en: "Tests run on the main branch, last 7 days", es: "Pruebas corridas en la rama main, últimos 7 días" } },
  { id: "flaky", label: { en: "Flaky tests", es: "Pruebas inestables" }, icon: Shuffle, hint: { en: "Tests that passed only after a retry", es: "Pruebas que pasaron solo al reintentar" } },
  { id: "duration", label: { en: "Median duration", es: "Duración mediana" }, icon: Timer, hint: { en: "Median wall time of a full suite run", es: "Tiempo mediano de una corrida completa de la suite" } },
];

export default function OverviewPage() {
  return (
    <DashboardPage
      title={<L en="Overview" es="Resumen" />}
      description={
        <L
          en="Every number here comes from a stored test result. The frame is built in phase 1; the first real Playwright runs land in phase 3."
          es="Cada número aquí sale de un resultado de prueba guardado. La estructura se hizo en la fase 1; las primeras corridas reales de Playwright llegan en la fase 3."
        />
      }
    >
      <section aria-labelledby="key-metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <h2 id="key-metrics" className="sr-only">
          <L en="Key metrics" es="Métricas clave" />
        </h2>
        {metrics.map((metric) => (
          <MetricCard key={metric.id} icon={metric.icon} label={<L {...metric.label} />} hint={<L {...metric.hint} />} value={null} />
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Test Theater</CardTitle>
            <CardDescription>
              <L
                en="Replay a recorded Playwright run: the browser video, the trace, each step and its logs, linked to the commit that ran it. Later you can start an approved test yourself and watch it finish."
                es="Repite una corrida grabada de Playwright: el video del navegador, el trace, cada paso y sus logs, ligados al commit que la corrió. Después podrás lanzar tú una prueba aprobada y ver cómo termina."
              />
            </CardDescription>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>
              <L en="Live Monitors" es="Monitores en vivo" />
            </CardTitle>
            <CardDescription>
              <L en="Scheduled checks against free public APIs, every three hours." es="Revisiones programadas contra APIs públicas gratuitas, cada tres horas." />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MonitorsSummary />
          </CardContent>
        </Card>
      </div>

      <RoadmapCard />
    </DashboardPage>
  );
}
