"use client";

import Link from "next/link";
import { Clock, Radar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatValue, monitorText, statusLabel, statusVariant } from "@/lib/monitors";
import { useMonitorData } from "./use-monitor-data";
import { L } from "@/components/site/l";

/** Shown before the first published run, so the card never looks broken or invented. */
const planned = [
  { id: "pokemon-tcg", name: { en: "Pokémon TCG prices", es: "Precios de cartas Pokémon" }, source: "TCGdex" },
  { id: "usgs-earthquakes", name: { en: "Earthquakes", es: "Sismos" }, source: "USGS" },
  { id: "gold-spot", name: { en: "Gold spot price", es: "Precio del oro" }, source: "XAUS" },
  { id: "usd-mxn", name: { en: "USD/MXN", es: "Dólar a peso (USD/MXN)" }, source: "Frankfurter" },
];

export function MonitorsSummary() {
  const data = useMonitorData();
  const rows =
    data.state === "ready" && data.snapshot.monitors.length > 0
      ? data.snapshot.monitors.map(({ monitor, latest }) => ({
          id: monitor.id,
          name: monitorText(monitor.id, "name", monitor.name),
          meta: latest.observation ? (
            formatValue(latest.observation.value, latest.observation.unit)
          ) : (
            <L en={`Source: ${monitor.source.name}`} es={`Fuente: ${monitor.source.name}`} />
          ),
          badge: (
            <Badge variant={statusVariant[latest.status]}>
              <L {...statusLabel[latest.status]} />
            </Badge>
          ),
        }))
      : planned.map((monitor) => ({
          id: monitor.id,
          name: monitor.name,
          meta: <L en={`Source: ${monitor.source}`} es={`Fuente: ${monitor.source}`} />,
          badge: (
            <Badge variant="outline">
              <Clock aria-hidden="true" />
              {data.state === "loading" ? <L en="Loading" es="Cargando" /> : <L en="No results yet" es="Sin resultados aún" />}
            </Badge>
          ),
        }));

  return (
    <div className="flex flex-col gap-3">
      <p id="monitors-summary-label" className="sr-only">
        <L en="Monitors" es="Monitores" />
      </p>
      <ul className="flex flex-col divide-y" aria-labelledby="monitors-summary-label">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3">
              <Radar className="size-4 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">
                  <L {...row.name} />
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">{row.meta}</p>
              </div>
            </div>
            {row.badge}
          </li>
        ))}
      </ul>
      <Link href="/dashboard/monitors/" className="text-sm text-brand underline-offset-4 hover:underline">
        <L en="See every check and its assertions" es="Ver cada revisión y sus aserciones" />
      </Link>
    </div>
  );
}
