/**
 * @qa-lab/results
 *
 * The one schema every stored result follows, so the dashboard, CI and the
 * monitors agree on what a result is. A result is only ever written by code
 * that actually ran a check; nothing in this package produces sample data.
 *
 * This file has no relative imports on purpose: it is consumed as TypeScript
 * source by Next.js, Vitest and Node's built-in type stripping.
 */
import { z } from "zod";

export const SCHEMA_VERSION = 1 as const;

const isoDateTime = z.iso.datetime({ offset: true });

/** Outcome of a single check or test. `error` means the check itself could not run. */
export const StatusSchema = z.enum(["pass", "fail", "error"]);
export type Status = z.infer<typeof StatusSchema>;

export const AssertionSchema = z.object({
  /** What was checked, in plain words: "Responds with HTTP 200". */
  name: z.string().min(1),
  passed: z.boolean(),
  expected: z.string().optional(),
  actual: z.string().optional(),
});
export type Assertion = z.infer<typeof AssertionSchema>;

/** Where and how a result was produced. */
export const RunnerSchema = z.object({
  /** "github-actions" for scheduled CI runs, "local" for a developer machine. */
  kind: z.enum(["github-actions", "local"]),
  runId: z.string().optional(),
  runUrl: z.url().optional(),
  commit: z.string().optional(),
});
export type Runner = z.infer<typeof RunnerSchema>;

/** The interesting value a monitor read from its source, e.g. the gold price. */
export const ObservationSchema = z.object({
  label: z.string().min(1),
  value: z.number().nullable(),
  unit: z.string(),
  /** When the source says the value was valid, which can be older than the check. */
  asOf: isoDateTime.nullable(),
  /** Short extra context from the source, e.g. the place of the strongest earthquake. */
  detail: z.string().optional(),
  /** Link to the source page for this value. */
  link: z.url().optional(),
});
export type Observation = z.infer<typeof ObservationSchema>;

export const MonitorCheckSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  kind: z.literal("monitor-check"),
  monitorId: z.string().regex(/^[a-z0-9-]+$/),
  startedAt: isoDateTime,
  durationMs: z.number().nonnegative(),
  httpStatus: z.number().int().nullable(),
  status: StatusSchema,
  /** Why the check could not run, when status is "error". */
  error: z.string().optional(),
  assertions: z.array(AssertionSchema),
  observation: ObservationSchema.nullable(),
  runner: RunnerSchema,
});
export type MonitorCheck = z.infer<typeof MonitorCheckSchema>;

/** Reserved for phase 3, when the Playwright suite starts storing its results. */
export const TestCaseResultSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  kind: z.literal("test-case"),
  suite: z.string(),
  title: z.string(),
  file: z.string(),
  project: z.string(),
  startedAt: isoDateTime,
  durationMs: z.number().nonnegative(),
  status: StatusSchema,
  retries: z.number().int().nonnegative(),
  attachments: z.array(z.object({ name: z.string(), contentType: z.string(), path: z.string() })),
  runner: RunnerSchema,
});
export type TestCaseResult = z.infer<typeof TestCaseResultSchema>;

export const ResultSchema = z.discriminatedUnion("kind", [MonitorCheckSchema, TestCaseResultSchema]);
export type Result = z.infer<typeof ResultSchema>;

/** Static description of a monitor, shown next to its results. */
export const MonitorInfoSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  description: z.string(),
  source: z.object({ name: z.string(), url: z.url() }),
  endpoint: z.url(),
  /** How often the scheduled workflow runs, for display. */
  schedule: z.string(),
});
export type MonitorInfo = z.infer<typeof MonitorInfoSchema>;

/** All stored checks of one monitor, newest last. */
export const MonitorHistorySchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  monitor: MonitorInfoSchema,
  checks: z.array(MonitorCheckSchema),
});
export type MonitorHistory = z.infer<typeof MonitorHistorySchema>;

export const MonitorStatsSchema = z.object({
  checks: z.number().int().nonnegative(),
  passed: z.number().int().nonnegative(),
  /** Share of checks that passed, 0 to 1. Null with no checks. */
  passRate: z.number().min(0).max(1).nullable(),
  p50Ms: z.number().nullable(),
  p95Ms: z.number().nullable(),
  since: isoDateTime.nullable(),
});
export type MonitorStats = z.infer<typeof MonitorStatsSchema>;

export const MonitorPointSchema = z.object({
  t: isoDateTime,
  status: StatusSchema,
  durationMs: z.number().nonnegative(),
  value: z.number().nullable(),
});
export type MonitorPoint = z.infer<typeof MonitorPointSchema>;

/** What the dashboard downloads: the latest check of each monitor plus a short series. */
export const MonitorsSnapshotSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  generatedAt: isoDateTime,
  monitors: z.array(
    z.object({
      monitor: MonitorInfoSchema,
      latest: MonitorCheckSchema,
      stats: MonitorStatsSchema,
      recent: z.array(MonitorPointSchema),
    }),
  ),
});
export type MonitorsSnapshot = z.infer<typeof MonitorsSnapshotSchema>;

/** Nearest-rank percentile of a list of numbers. Null for an empty list. */
export function percentile(values: readonly number[], p: number): number | null {
  if (values.length === 0) return null;
  if (p < 0 || p > 100) throw new RangeError("p must be between 0 and 100");
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));
  return sorted[rank - 1] ?? null;
}

export function monitorStats(checks: readonly MonitorCheck[]): MonitorStats {
  const durations = checks.filter((c) => c.status !== "error").map((c) => c.durationMs);
  const passed = checks.filter((c) => c.status === "pass").length;
  return {
    checks: checks.length,
    passed,
    passRate: checks.length === 0 ? null : passed / checks.length,
    p50Ms: percentile(durations, 50),
    p95Ms: percentile(durations, 95),
    since: checks[0]?.startedAt ?? null,
  };
}

export function toPoint(check: MonitorCheck): MonitorPoint {
  return {
    t: check.startedAt,
    status: check.status,
    durationMs: check.durationMs,
    value: check.observation?.value ?? null,
  };
}
