import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { StartHere } from "@/components/dashboard/start-here";
import { MonitorsSummary } from "@/components/monitors/monitors-summary";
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
          en="Every number here comes from a recorded Playwright run or a stored monitor check. Nothing is sample data."
          es="Cada número aquí sale de una corrida grabada de Playwright o de una revisión guardada de un monitor. Nada son datos de ejemplo."
        />
      }
    >
      <StartHere />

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
