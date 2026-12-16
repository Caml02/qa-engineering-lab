import {
  CiIndexSchema,
  type CiCounts,
  type CiIndex,
  type CiJobOutcome,
  type CiRun,
  type CiSuite,
} from "@qa-lab/results";
import type { Text } from "./i18n";
import { loadJson, type Loaded } from "./theater";

export const loadCiIndex = (base: string, fetchImpl?: typeof fetch): Promise<Loaded<CiIndex>> =>
  loadJson(`${base}/index.json`, CiIndexSchema, fetchImpl);

export const suiteLabel: Record<CiSuite["id"], Text> = {
  unit: { en: "Unit tests (Vitest)", es: "Pruebas unitarias (Vitest)" },
  e2e: { en: "End-to-end and accessibility (Playwright)", es: "End-to-end y accesibilidad (Playwright)" },
};

export const jobLabel: Record<string, Text> = {
  quality: { en: "Lint, types, unit, build", es: "Lint, tipos, unitarias, build" },
  e2e: { en: "E2E", es: "E2E" },
};

export const jobOutcomeLabel: Record<CiJobOutcome, Text> = {
  success: { en: "passed", es: "pasó" },
  failure: { en: "failed", es: "falló" },
  cancelled: { en: "cancelled", es: "cancelado" },
  skipped: { en: "skipped", es: "omitido" },
};

export const jobOutcomeVariant: Record<CiJobOutcome, "success" | "danger" | "warning" | "outline"> = {
  success: "success",
  failure: "danger",
  cancelled: "warning",
  skipped: "outline",
};

/** "107 passed · 0 failed · 0 flaky · 0 skipped" in the reader's language. */
export function countsLine(counts: CiCounts): Text {
  return {
    en: `${counts.passed} passed · ${counts.failed} failed · ${counts.flaky} flaky · ${counts.skipped} skipped`,
    es: `${counts.passed} pasaron · ${counts.failed} fallaron · ${counts.flaky} inestables · ${counts.skipped} omitidas`,
  };
}

/** Link to the workflow run that produced this evidence, where its artifacts can be downloaded. */
export function runUrl(run: CiRun): string | undefined {
  return run.runner.kind === "github-actions" ? run.runner.runUrl : undefined;
}

/**
 * How the run reads at a glance. A run where nothing failed but a job was cancelled or skipped
 * (usually a newer push replaced it) did not pass, and it did not fail either.
 */
export type CiRunVerdict = "passed" | "failed" | "incomplete";

export function runVerdict(run: CiRun): CiRunVerdict {
  if (run.status === "pass") return "passed";
  const failed =
    run.jobs.some((job) => job.outcome === "failure") || run.suites.some((suite) => suite.totals.failed > 0);
  return failed || run.jobs.length === 0 ? "failed" : "incomplete";
}

export const runVerdictLabel: Record<CiRunVerdict, Text> = {
  passed: { en: "Passed", es: "Pasó" },
  failed: { en: "Failed", es: "Falló" },
  incomplete: { en: "Incomplete", es: "Incompleta" },
};

export const runVerdictVariant: Record<CiRunVerdict, "success" | "danger" | "warning"> = {
  passed: "success",
  failed: "danger",
  incomplete: "warning",
};

export const shortSha = (sha: string) => sha.slice(0, 7);
