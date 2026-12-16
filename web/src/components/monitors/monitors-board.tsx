"use client";

import { Radar } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { site } from "@/content/site";
import { formatAgo } from "@/lib/monitors";
import { MonitorCard } from "./monitor-card";
import { useMonitorData } from "./use-monitor-data";

export function MonitorsBoard() {
  const data = useMonitorData();

  if (data.state === "loading") {
    return (
      <div role="status" aria-live="polite" className="grid gap-4 lg:grid-cols-2">
        <span className="sr-only">Loading monitor results</span>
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
        title={invalid ? "Monitor results could not be read" : "No monitor results yet"}
        description={
          invalid
            ? `${data.reason} Nothing is shown rather than showing data that may be wrong.`
            : "Results are published by a scheduled GitHub Actions workflow every three hours and appear here after its first run."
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
        Updated <time dateTime={snapshot.generatedAt}>{formatAgo(snapshot.generatedAt, now)}</time> by the{" "}
        <a href={site.monitorWorkflowUrl} className="text-brand underline-offset-4 hover:underline">
          Live Monitors workflow
        </a>
        . Prices are reference data from each source, not trading quotes.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {snapshot.monitors.map((entry) => (
          <MonitorCard key={entry.monitor.id} entry={entry} now={now} />
        ))}
      </div>
    </div>
  );
}
