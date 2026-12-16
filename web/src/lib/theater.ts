import {
  TheaterIndexSchema,
  TheaterRunSchema,
  type TheaterIndex,
  type TheaterOutcome,
  type TheaterRun,
  type TheaterRunSummary,
} from "@qa-lab/results";
import type { z } from "zod";
import type { Text } from "./i18n";

export type Loaded<T> =
  | { state: "loading" }
  | { state: "ready"; value: T }
  /** Nothing published yet, or the data branch cannot be reached. */
  | { state: "unavailable"; reason: string }
  /** A file was found but does not match the schema. Never shown as data. */
  | { state: "invalid"; reason: string };

/** Downloads a JSON file and validates it. Never throws. */
export async function loadJson<T>(
  url: string,
  schema: z.ZodType<T>,
  fetchImpl: typeof fetch = fetch,
): Promise<Loaded<T>> {
  let response: Response;
  try {
    response = await fetchImpl(url, { cache: "no-store" });
  } catch {
    return { state: "unavailable", reason: "The file could not be downloaded." };
  }
  if (!response.ok) return { state: "unavailable", reason: `The file answered HTTP ${response.status}.` };
  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return { state: "invalid", reason: "The file is not valid JSON." };
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return { state: "invalid", reason: "The file does not match the expected schema." };
  return { state: "ready", value: parsed.data };
}

export const loadTheaterIndex = (base: string, fetchImpl?: typeof fetch): Promise<Loaded<TheaterIndex>> =>
  loadJson(`${base}/index.json`, TheaterIndexSchema, fetchImpl);

export const loadTheaterRun = (base: string, id: string, fetchImpl?: typeof fetch): Promise<Loaded<TheaterRun>> =>
  loadJson(`${base}/runs/${encodeURIComponent(id)}/run.json`, TheaterRunSchema, fetchImpl);

/** Address of a file stored with a run. Paths were checked by the schema to stay inside the run folder. */
export function runFileUrl(base: string, runId: string, path: string): string {
  return `${base}/runs/${encodeURIComponent(runId)}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Opens a trace in Playwright's own Trace Viewer, which loads it in the browser. */
export function traceViewerUrl(traceUrl: string): string {
  return `https://trace.playwright.dev/?trace=${encodeURIComponent(traceUrl)}`;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`;
  const minutes = Math.floor(ms / 60_000);
  return `${minutes} min ${Math.round((ms % 60_000) / 1000)} s`;
}

export const outcomeLabel: Record<TheaterOutcome, Text> = {
  passed: { en: "Passed", es: "Pasó" },
  failed: { en: "Failed", es: "Falló" },
  flaky: { en: "Flaky", es: "Inestable" },
  skipped: { en: "Skipped", es: "Omitida" },
};

export const outcomeVariant: Record<TheaterOutcome, "success" | "danger" | "warning" | "outline"> = {
  passed: "success",
  failed: "danger",
  flaky: "warning",
  skipped: "outline",
};

/** Failed tests first, then flaky, then the rest in suite order. */
export function orderTests<T extends { outcome: TheaterOutcome }>(tests: readonly T[]): T[] {
  const rank: Record<TheaterOutcome, number> = { failed: 0, flaky: 1, passed: 2, skipped: 3 };
  return tests
    .map((test, i) => ({ test, i }))
    .sort((a, b) => rank[a.test.outcome] - rank[b.test.outcome] || a.i - b.i)
    .map(({ test }) => test);
}

export type TheaterStats = {
  latest: TheaterRunSummary;
  /** Share of the latest run's tests that passed, retries included, 0 to 1. Null if every test was skipped. */
  passRate: number | null;
  /** Tests that ran (skipped ones excluded) across every recorded run. */
  executed: number;
  /** Tests in the latest run that passed only after a retry. */
  flaky: number;
  /** Median wall time of a recorded run. */
  medianMs: number;
  runs: number;
};

/** Overview numbers from the recorded runs, newest first. Null before the first run, so nothing is ever made up. */
export function theaterStats(runs: readonly TheaterRunSummary[]): TheaterStats | null {
  const latest = runs[0];
  if (!latest) return null;
  const ran = (run: TheaterRunSummary) => run.totals.passed + run.totals.failed + run.totals.flaky;
  const latestRan = ran(latest);
  const durations = runs.map((run) => run.durationMs).sort((a, b) => a - b);
  const mid = Math.floor(durations.length / 2);
  const medianMs = durations.length % 2 ? durations[mid] : (durations[mid - 1] + durations[mid]) / 2;
  return {
    latest,
    passRate: latestRan === 0 ? null : (latest.totals.passed + latest.totals.flaky) / latestRan,
    executed: runs.reduce((sum, run) => sum + ran(run), 0),
    flaky: latest.totals.flaky,
    medianMs,
    runs: runs.length,
  };
}

export function formatPercent(share: number): string {
  return `${Math.round(share * 1000) / 10}%`;
}
