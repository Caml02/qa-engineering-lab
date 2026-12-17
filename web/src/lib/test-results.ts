import type { CiFailure, CiRun } from "@qa-lab/results";
import { suiteOf } from "@/content/tests/inventory";
import type { InventoryEntry } from "@/content/tests/types";
import type { Text } from "./i18n";

/**
 * What the latest CI run says about one test case.
 * - passed: its suite ran and nothing in it failed.
 * - failed: a failure in the run belongs to this case; the reasons say why.
 * - unknown: its suite did not run, or the run only kept part of its failures.
 * - scheduled / manual: CI does not run it.
 */
export type CaseResult =
  | { state: "passed" }
  | { state: "failed"; failures: CiFailure[] }
  | { state: "unknown"; why: Text }
  | { state: "scheduled" }
  | { state: "manual" };

const notRun: Text = { en: "Its suite did not run in the last CI run.", es: "Su suite no corrió en la última corrida del CI." };
const partial: Text = {
  en: "The last run failed in this suite but did not keep the details of every failure.",
  es: "La última corrida falló en esta suite pero no guardó el detalle de todas las fallas.",
};

function belongs(entry: InventoryEntry, failure: CiFailure): boolean {
  if (failure.file !== entry.file) return false;
  return !entry.match || entry.match.some((words) => failure.title.includes(words));
}

export function caseResult(entry: InventoryEntry, run: CiRun | undefined): CaseResult {
  if (entry.runs === "hand") return { state: "manual" };
  if (entry.runs === "schedule") return { state: "scheduled" };
  const suite = run?.suites.find((item) => item.id === suiteOf(entry));
  if (!suite) return { state: "unknown", why: notRun };
  if (suite.totals.failed === 0) return { state: "passed" };
  const details = suite.details ?? [];
  const failures = details.filter((failure) => belongs(entry, failure));
  if (failures.length > 0) return { state: "failed", failures };
  // Failures we cannot see might be this case's: say so rather than call it passed.
  return details.length < suite.totals.failed ? { state: "unknown", why: partial } : { state: "passed" };
}

export type ResultTally = Record<CaseResult["state"], number>;

export function tallyResults(entries: InventoryEntry[], run: CiRun | undefined): ResultTally {
  const tally: ResultTally = { passed: 0, failed: 0, unknown: 0, scheduled: 0, manual: 0 };
  for (const entry of entries) tally[caseResult(entry, run).state] += 1;
  return tally;
}

/** Failures in the run that no inventory case claims, so none goes unseen. */
export function unclaimedFailures(entries: InventoryEntry[], run: CiRun | undefined): CiFailure[] {
  if (!run) return [];
  return run.suites
    .flatMap((suite) => suite.details ?? [])
    .filter((failure) => !entries.some((entry) => belongs(entry, failure)));
}

export const caseResultLabel: Record<CaseResult["state"], Text> = {
  passed: { en: "Passed", es: "Pasó" },
  failed: { en: "Failed", es: "Falló" },
  unknown: { en: "No result", es: "Sin resultado" },
  scheduled: { en: "Scheduled", es: "Programada" },
  manual: { en: "Manual", es: "Manual" },
};

export const caseResultVariant: Record<CaseResult["state"], "success" | "danger" | "warning" | "outline" | "info"> = {
  passed: "success",
  failed: "danger",
  unknown: "warning",
  scheduled: "outline",
  manual: "info",
};
