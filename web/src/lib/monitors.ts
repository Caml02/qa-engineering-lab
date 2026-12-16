import { MonitorsSnapshotSchema, type MonitorsSnapshot, type Status } from "@qa-lab/results";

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

export const statusLabel: Record<Status, string> = { pass: "Passing", fail: "Failing", error: "Unreachable" };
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

/** "5 min ago", "3 h ago", "2 days ago". Times in the future read as "just now". */
export function formatAgo(iso: string, now: Date): string {
  const minutes = Math.max(0, Math.round((now.getTime() - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.round(hours / 24)} days ago`;
}

export function formatPercent(rate: number | null): string {
  return rate === null ? "—" : `${(rate * 100).toFixed(rate === 1 ? 0 : 1)}%`;
}
