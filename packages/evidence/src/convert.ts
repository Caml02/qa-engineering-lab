/**
 * Builds one CI evidence run from the CI jobs' outcomes and their reports.
 */
import type { CiCounts, CiJobOutcome, CiRun, CiSuite, Runner } from "@qa-lab/results";
import type { PlaywrightReport, PlaywrightSuite, VitestReport } from "./reports.ts";

/** At most this many failing test titles are kept per suite. */
export const MAX_FAILURES = 20;

const empty = (): CiCounts => ({ passed: 0, failed: 0, flaky: 0, skipped: 0 });

function add(into: CiCounts, from: CiCounts) {
  into.passed += from.passed;
  into.failed += from.failed;
  into.flaky += from.flaky;
  into.skipped += from.skipped;
}

/** One line of plain text: no terminal colors, no control characters, bounded length. */
export function cleanLine(text: string, max = 160): string {
  // eslint-disable-next-line no-control-regex
  const line = (text.split("\n")[0] ?? "")
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

/** Vitest reports, one per package, as a single unit suite with a group per package. */
export function unitSuite(reports: { name: string; report: VitestReport }[]): CiSuite {
  const totals = empty();
  const failures: string[] = [];
  let durationMs = 0;
  const groups = reports.map(({ name, report }) => {
    const counts = empty();
    for (const file of report.testResults) {
      durationMs += Math.max(0, file.endTime - file.startTime);
      for (const test of file.assertionResults) {
        if (test.status === "passed") counts.passed += 1;
        else if (test.status === "failed") {
          counts.failed += 1;
          failures.push(cleanLine(`${name}: ${test.fullName}`));
        } else counts.skipped += 1;
      }
    }
    add(totals, counts);
    return { name, ...counts };
  });
  return { id: "unit", durationMs: Math.round(durationMs), totals, groups, failures: failures.slice(0, MAX_FAILURES) };
}

/** The Playwright report as the e2e suite, with a group per browser project. */
export function e2eSuite(report: PlaywrightReport): CiSuite {
  const byProject = new Map<string, CiCounts>();
  const failures: string[] = [];
  const walk = (suite: PlaywrightSuite, path: string[]) => {
    const here = suite.title ? [...path, suite.title] : path;
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        const counts = byProject.get(test.projectName) ?? empty();
        byProject.set(test.projectName, counts);
        if (test.status === "expected") counts.passed += 1;
        else if (test.status === "flaky") counts.flaky += 1;
        else if (test.status === "skipped") counts.skipped += 1;
        else {
          counts.failed += 1;
          failures.push(cleanLine(`[${test.projectName}] ${[...here, spec.title].join(" › ")}`));
        }
      }
    }
    for (const child of suite.suites ?? []) walk(child, here);
  };
  for (const suite of report.suites) walk(suite, []);
  const totals = empty();
  const groups = [...byProject].map(([name, counts]) => {
    add(totals, counts);
    return { name, ...counts };
  });
  return {
    id: "e2e",
    durationMs: Math.round(report.stats.duration),
    totals,
    groups,
    failures: failures.slice(0, MAX_FAILURES),
  };
}

export function buildRun(options: {
  id: string;
  startedAt: string;
  commit: CiRun["commit"];
  jobs: { name: string; outcome: CiJobOutcome }[];
  suites: CiSuite[];
  runner: Runner;
}): CiRun {
  const { id, startedAt, commit, jobs, suites, runner } = options;
  const failedSuite = suites.some((suite) => suite.totals.failed > 0);
  const status = jobs.length > 0 && jobs.every((job) => job.outcome === "success") && !failedSuite ? "pass" : "fail";
  return {
    id,
    startedAt,
    status,
    commit: { ...commit, message: cleanLine(commit.message, 120) },
    jobs,
    suites,
    runner,
  };
}
