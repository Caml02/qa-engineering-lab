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

/** One test case result in the flat results history. Test Theater runs use TheaterRunSchema below. */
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

/*
 * Test Theater: one recorded run of the Playwright suite, with what a reviewer needs to replay
 * each test: its steps, errors, console output, video, trace and screenshots. Written by
 * @qa-lab/theater from Playwright's JSON report; file paths are relative to the run's folder.
 */

/** Playwright's own outcome for a test: flaky means it failed, then passed on a retry. */
export const TheaterOutcomeSchema = z.enum(["passed", "failed", "flaky", "skipped"]);
export type TheaterOutcome = z.infer<typeof TheaterOutcomeSchema>;

export type TheaterStep = {
  title: string;
  durationMs: number;
  passed: boolean;
  error?: string;
  steps: TheaterStep[];
};
export const TheaterStepSchema: z.ZodType<TheaterStep> = z.lazy(() =>
  z.object({
    title: z.string().min(1),
    durationMs: z.number().nonnegative(),
    passed: z.boolean(),
    error: z.string().optional(),
    steps: z.array(TheaterStepSchema),
  }),
);

const relativePath = z
  .string()
  .regex(/^[a-z0-9][a-z0-9._/-]*$/i)
  .refine((path) => !path.split("/").includes(".."), "must stay inside the run folder");

export const TheaterTestSchema = z.object({
  /** Playwright's stable test id plus the project, safe as a folder name. */
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  /** Describe blocks around the test, outermost first. */
  path: z.array(z.string()),
  file: z.string(),
  line: z.number().int().nonnegative(),
  project: z.string(),
  outcome: TheaterOutcomeSchema,
  durationMs: z.number().nonnegative(),
  /** How many times the test was retried before this final attempt. */
  retries: z.number().int().nonnegative(),
  steps: z.array(TheaterStepSchema),
  errors: z.array(z.string()),
  /** Console errors and uncaught exceptions the page logged. */
  console: z.array(z.string()),
  video: relativePath.nullable(),
  trace: relativePath.nullable(),
  screenshots: z.array(z.object({ name: z.string(), path: relativePath })),
});
export type TheaterTest = z.infer<typeof TheaterTestSchema>;

export const TheaterTotalsSchema = z.object({
  passed: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  flaky: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
});
export type TheaterTotals = z.infer<typeof TheaterTotalsSchema>;

export const TheaterTriggerSchema = z.enum(["schedule", "push", "manual", "visitor"]);
export type TheaterTrigger = z.infer<typeof TheaterTriggerSchema>;

export const TheaterRunSummarySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  startedAt: isoDateTime,
  durationMs: z.number().nonnegative(),
  /** pass when nothing failed; flaky tests are counted but do not fail the run. */
  status: z.enum(["pass", "fail"]),
  totals: TheaterTotalsSchema,
  /** Playwright version that ran the suite. */
  playwright: z.string(),
  runner: RunnerSchema,
  /** What started the recording; "visitor" is the dashboard's Run it yourself button. */
  trigger: TheaterTriggerSchema.optional(),
});
export type TheaterRunSummary = z.infer<typeof TheaterRunSummarySchema>;

export const TheaterRunSchema = TheaterRunSummarySchema.extend({
  schemaVersion: z.literal(SCHEMA_VERSION),
  kind: z.literal("theater-run"),
  tests: z.array(TheaterTestSchema),
});
export type TheaterRun = z.infer<typeof TheaterRunSchema>;

/** theater/index.json on the data branch: the kept runs, newest first. */
export const TheaterIndexSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  generatedAt: isoDateTime,
  runs: z.array(TheaterRunSummarySchema),
});
export type TheaterIndex = z.infer<typeof TheaterIndexSchema>;

/*
 * CI evidence: what the CI workflow found for one commit on main, kept on the data branch as
 * ci/index.json. Written by @qa-lab/evidence from the jobs' own reports; a job that did not
 * produce a report is listed with its outcome and no counts.
 */

/** How a CI job ended, as GitHub Actions reports it in `needs.<job>.result`. */
export const CiJobOutcomeSchema = z.enum(["success", "failure", "cancelled", "skipped"]);
export type CiJobOutcome = z.infer<typeof CiJobOutcomeSchema>;

export const CiCountsSchema = z.object({
  passed: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  flaky: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
});
export type CiCounts = z.infer<typeof CiCountsSchema>;

export const CiFailureSchema = z.object({
  title: z.string().min(1),
  file: z.string(),
  reason: z.string(),
});
export type CiFailure = z.infer<typeof CiFailureSchema>;

export const CiSuiteSchema = z.object({
  /** unit: Vitest in every package; e2e: Playwright end-to-end and accessibility. */
  id: z.enum(["unit", "e2e"]),
  durationMs: z.number().nonnegative(),
  totals: CiCountsSchema,
  /** Per package (unit) or per browser project (e2e). */
  groups: z.array(CiCountsSchema.extend({ name: z.string().min(1) })),
  /** Titles of the tests that failed, for the reader to look up in the run. */
  failures: z.array(z.string()),
  /**
   * Each failed test with its file, as a path from the repository root, and the first line of its
   * error. Optional: runs published before it existed only have the titles.
   */
  details: z.array(CiFailureSchema).optional(),
});
export type CiSuite = z.infer<typeof CiSuiteSchema>;

export const CiRunSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  startedAt: isoDateTime,
  /** pass only when every job succeeded. */
  status: z.enum(["pass", "fail"]),
  commit: z.object({
    sha: z.string().regex(/^[0-9a-f]{7,40}$/),
    /** First line of the commit message. */
    message: z.string(),
    url: z.url().optional(),
  }),
  jobs: z.array(z.object({ name: z.string().min(1), outcome: CiJobOutcomeSchema })),
  suites: z.array(CiSuiteSchema),
  runner: RunnerSchema,
});
export type CiRun = z.infer<typeof CiRunSchema>;

/** ci/index.json on the data branch: the kept CI runs on main, newest first. */
export const CiIndexSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  generatedAt: isoDateTime,
  runs: z.array(CiRunSchema),
});
export type CiIndex = z.infer<typeof CiIndexSchema>;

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
