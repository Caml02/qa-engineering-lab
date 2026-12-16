import type { Metadata } from "next";
import { CheckCircle2, Clock, PlayCircle, Radar, Shuffle, Timer } from "lucide-react";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { MetricCard } from "@/components/dashboard/metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Overview" };

const metrics = [
  { label: "Pass rate", icon: CheckCircle2, hint: "Share of tests that passed in the latest run" },
  { label: "Tests executed", icon: PlayCircle, hint: "Tests run on the main branch, last 7 days" },
  { label: "Flaky tests", icon: Shuffle, hint: "Tests that passed only after a retry" },
  { label: "Median duration", icon: Timer, hint: "Median wall time of a full suite run" },
];

const monitors = [
  { name: "Pokémon TCG prices", source: "TCGdex" },
  { name: "Earthquakes", source: "USGS" },
  { name: "Gold spot price", source: "XAUS" },
  { name: "USD/MXN", source: "Frankfurter" },
];

export default function OverviewPage() {
  return (
    <DashboardPage
      title="Overview"
      description="Every number here comes from a stored test result. The frame is built in phase 1; the first real Playwright runs land in phase 3."
    >
      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} value={null} />
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Test Theater</CardTitle>
            <CardDescription>
              Replay a recorded Playwright run: the browser video, the trace, each step and its logs, linked to the commit
              that ran it. Later you can start an approved test yourself and watch it finish.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={PlayCircle}
              title="No recorded runs yet"
              description="The first suite runs in CI and its recordings are published here."
              phase={3}
              className="py-10"
            />
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Live Monitors</CardTitle>
            <CardDescription>Scheduled checks against public APIs, with their history.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y">
              {monitors.map((monitor) => (
                <li key={monitor.name} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Radar className="size-4 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium">{monitor.name}</p>
                      <p className="text-xs text-muted-foreground">Source: {monitor.source}</p>
                    </div>
                  </div>
                  <Badge variant="outline">
                    <Clock aria-hidden="true" />
                    Not scheduled yet
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <RoadmapCard />
    </DashboardPage>
  );
}
