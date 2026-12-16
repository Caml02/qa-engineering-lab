"use client";

import Link from "next/link";
import { Clock, Radar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatValue, statusLabel, statusVariant } from "@/lib/monitors";
import { useMonitorData } from "./use-monitor-data";

/** Shown before the first published run, so the card never looks broken or invented. */
const planned = [
  { name: "Pokémon TCG prices", source: "TCGdex" },
  { name: "Earthquakes", source: "USGS" },
  { name: "Gold spot price", source: "XAUS" },
  { name: "USD/MXN", source: "Frankfurter" },
];

export function MonitorsSummary() {
  const data = useMonitorData();
  const rows =
    data.state === "ready" && data.snapshot.monitors.length > 0
      ? data.snapshot.monitors.map(({ monitor, latest }) => ({
          name: monitor.name,
          meta: latest.observation ? formatValue(latest.observation.value, latest.observation.unit) : `Source: ${monitor.source.name}`,
          badge: <Badge variant={statusVariant[latest.status]}>{statusLabel[latest.status]}</Badge>,
        }))
      : planned.map((monitor) => ({
          name: monitor.name,
          meta: `Source: ${monitor.source}`,
          badge: (
            <Badge variant="outline">
              <Clock aria-hidden="true" />
              {data.state === "loading" ? "Loading" : "No results yet"}
            </Badge>
          ),
        }));

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y" aria-label="Monitors">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3">
              <Radar className="size-4 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">{row.name}</p>
                <p className="text-xs text-muted-foreground tabular-nums">{row.meta}</p>
              </div>
            </div>
            {row.badge}
          </li>
        ))}
      </ul>
      <Link href="/dashboard/monitors/" className="text-sm text-brand underline-offset-4 hover:underline">
        See every check and its assertions
      </Link>
    </div>
  );
}
