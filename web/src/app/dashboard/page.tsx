import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { StartHere } from "@/components/dashboard/start-here";
import { MonitorsSummary } from "@/components/monitors/monitors-summary";
import { InventorySummary } from "@/components/tests/inventory-summary";
import { LatestCiResult } from "@/components/tests/latest-ci-result";
import { LatestRun, TheaterMetrics } from "@/components/theater/theater-overview";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { L } from "@/components/site/l";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <DashboardPage
      title={<L en="Overview" es="Resumen" />}
      description={
        <L
          en="How many tests this app has and of which type, what the last CI run passed and failed and why, plus recorded runs and live monitors. Every number comes from the test files, CI or a stored check. Nothing is sample data."
          es="Cuántas pruebas tiene esta app y de qué tipo, qué pasó y qué falló en la última corrida del CI y por qué, más las corridas grabadas y los monitores en vivo. Cada número sale de los archivos de prueba, del CI o de una revisión guardada. Nada son datos de ejemplo."
        />
      }
    >
      <StartHere />

      <div className="grid gap-4 xl:grid-cols-2">
        <InventorySummary />
        <LatestCiResult />
      </div>

      <TheaterMetrics />

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Test Theater</CardTitle>
            <CardDescription>
              <L
                en="Replay a recorded Playwright run: the browser video, the trace, each step and its logs, linked to the commit that ran it."
                es="Repite una corrida grabada de Playwright: el video del navegador, el trace, cada paso y sus logs, ligados al commit que la corrió."
              />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LatestRun />
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>
              <L en="Live Monitors" es="Monitores en vivo" />
            </CardTitle>
            <CardDescription>
              <L
                en="Scheduled checks against free public APIs, every three hours."
                es="Revisiones programadas contra APIs públicas gratuitas, cada tres horas."
              />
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
