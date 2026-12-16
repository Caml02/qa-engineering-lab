import { MonitorsSnapshotSchema, type MonitorsSnapshot, type Status } from "@qa-lab/results";
import type { Text } from "./i18n";

export type MonitorData =
  | { state: "loading" }
  | { state: "ready"; snapshot: MonitorsSnapshot }
  /** No results published yet, or the data branch cannot be reached. */
  | { state: "unavailable"; reason: string }
  /** A file was found but it does not match the schema. Never shown as data. */
  | { state: "invalid"; reason: string };

/** Downloads and validates the latest monitor snapshot. Never throws. */
export async function loadMonitorData(url: string, fetchImpl: typeof fetch = fetch): Promise<MonitorData> {
  let response: Response;
  try {
    response = await fetchImpl(url, { cache: "no-store" });
  } catch {
    return { state: "unavailable", reason: "The results could not be downloaded." };
  }
  if (!response.ok) return { state: "unavailable", reason: `The results file answered HTTP ${response.status}.` };

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return { state: "invalid", reason: "The results file is not valid JSON." };
  }
  const parsed = MonitorsSnapshotSchema.safeParse(json);
  if (!parsed.success) return { state: "invalid", reason: "The results file does not match the expected schema." };
  return { state: "ready", snapshot: parsed.data };
}

export const statusLabel: Record<Status, Text> = {
  pass: { en: "Passing", es: "Pasa" },
  fail: { en: "Failing", es: "Falla" },
  error: { en: "Unreachable", es: "Sin respuesta" },
};

/**
 * Spanish names for the monitors this project runs. The results files are written in English,
 * so these are looked up by monitor id; an unknown id keeps its recorded text.
 */
const spanish: Record<string, { name: string; description: string; label: string }> = {
  "pokemon-tcg": {
    name: "Precios de cartas Pokémon",
    description: "Precio de mercado de una carta del TCG según TCGdex.",
    label: "Furret, Darkness Ablaze",
  },
  "usgs-earthquakes": {
    name: "Sismos",
    description: "Sismos de magnitud 4.5 o más en el último día, según el USGS.",
    label: "Sismos M4.5+ en el último día",
  },
  "gold-spot": {
    name: "Precio del oro",
    description: "Precio spot indicativo del oro en dólares por onza troy.",
    label: "Oro, USD por onza troy",
  },
  "usd-mxn": {
    name: "Dólar a peso (USD/MXN)",
    description: "Tipo de cambio de referencia del dólar en pesos mexicanos.",
    label: "Dólar estadounidense en pesos mexicanos",
  },
};

export function monitorText(id: string, field: "name" | "description" | "label", recorded: string): Text {
  return { en: recorded, es: spanish[id]?.[field] ?? recorded };
}
export const statusVariant: Record<Status, "success" | "danger" | "warning"> = { pass: "success", fail: "danger", error: "warning" };

/** Formats an observed value with its unit, e.g. "$3,012.40 / oz" or "18.4512 MXN". */
export function formatValue(value: number | null, unit: string): string {
  if (value === null) return "—";
  if (unit === "USD" || unit === "EUR") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: unit, minimumFractionDigits: 2 }).format(value);
  }
  if (unit === "USD/oz") {
    return `${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)} / oz`;
  }
  if (unit === "MXN") return `${value.toFixed(4)} MXN`;
  return `${new Intl.NumberFormat("en-US").format(value)} ${unit}`;
}

/** "5 min ago" / "hace 5 min", "3 h ago", "2 days ago". Times in the future read as "just now". */
export function formatAgo(iso: string, now: Date): Text {
  const minutes = Math.max(0, Math.round((now.getTime() - Date.parse(iso)) / 60_000));
  if (minutes < 1) return { en: "just now", es: "justo ahora" };
  if (minutes < 60) return { en: `${minutes} min ago`, es: `hace ${minutes} min` };
  const hours = Math.round(minutes / 60);
  if (hours < 48) return { en: `${hours} h ago`, es: `hace ${hours} h` };
  const days = Math.round(hours / 24);
  return { en: `${days} days ago`, es: `hace ${days} días` };
}

export function formatPercent(rate: number | null): string {
  return rate === null ? "—" : `${(rate * 100).toFixed(rate === 1 ? 0 : 1)}%`;
}
