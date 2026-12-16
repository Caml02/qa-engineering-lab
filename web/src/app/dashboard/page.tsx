import type { Metadata } from "next";
import { CheckCircle2, PlayCircle, Shuffle, Timer } from "lucide-react";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { MetricCard } from "@/components/dashboard/metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { MonitorsSummary } from "@/components/monitors/monitors-summary";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Overview" };

const metrics = [
  { label: "Pass rate", icon: CheckCircle2, hint: "Share of tests that passed in the latest run" },
  { label: "Tests executed", icon: PlayCircle, hint: "Tests run on the main branch, last 7 days" },
  { label: "Flaky tests", icon: Shuffle, hint: "Tests that passed only after a retry" },
  { label: "Median duration", icon: Timer, hint: "Median wall time of a full suite run" },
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
            <CardDescription>Scheduled checks against free public APIs, every three hours.</CardDescription>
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
