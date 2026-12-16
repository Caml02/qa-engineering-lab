/**
 * Playwright JSON report → Test Theater run. Pure: no file system, so it is unit tested with
 * small hand-written reports. Returns the run plus the artifact files to copy next to it.
 */
import { extname } from "node:path";
import {
  SCHEMA_VERSION,
  TheaterRunSchema,
  type Runner,
  type TheaterOutcome,
  type TheaterRun,
  type TheaterStep,
  type TheaterTest,
  type TheaterTrigger,
} from "@qa-lab/results";
import type { Report, ReportResult, ReportSpec, ReportStep, ReportSuite, ReportTest } from "./report.ts";

/** A file to copy: `from` is where Playwright wrote it, `to` is relative to the run's folder. */
export type FileCopy = { from: string; to: string };

const MAX_TEXT = 2_000;
const MAX_CONSOLE_LINES = 50;

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;]*m/g;

/** Error text without terminal colors, trimmed to a readable length. */
export function cleanText(text: string, max = MAX_TEXT): string {
  const plain = text.replace(ANSI, "").trim();
  return plain.length > max ? `${plain.slice(0, max - 1)}…` : plain;
}

export function slug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "item"
  );
}

const outcome: Record<ReportTest["status"], TheaterOutcome> = {
  expected: "passed",
  unexpected: "failed",
  flaky: "flaky",
  skipped: "skipped",
};

function convertSteps(steps: ReportStep[] | undefined): TheaterStep[] {
  return (steps ?? []).map((step) => ({
    title: cleanText(step.title, 300),
    durationMs: Math.max(0, step.duration),
    passed: !step.error,
    ...(step.error?.message ? { error: cleanText(step.error.message) } : {}),
    steps: convertSteps(step.steps),
  }));
}

function consoleLines(result: ReportResult): string[] {
  const attachment = result.attachments.find((a) => a.name === "console-errors" && a.body);
  if (!attachment?.body) return [];
  return Buffer.from(attachment.body, "base64")
    .toString("utf8")
    .split("\n")
    .filter(Boolean)
    .slice(0, MAX_CONSOLE_LINES)
    .map((line) => cleanText(line, 500));
}

function convertTest(spec: ReportSpec, test: ReportTest, path: string[], files: FileCopy[]): TheaterTest | null {
  const result = test.results.at(-1);
  if (!result) return null;
  const id = slug(`${spec.id}-${test.projectName}`);
  const artifact = (from: string, name: string) => {
    const to = `${id}/${name}`;
    files.push({ from, to });
    return to;
  };

  let video: string | null = null;
  let trace: string | null = null;
  const screenshots: TheaterTest["screenshots"] = [];
  for (const attachment of result.attachments) {
    if (!attachment.path) continue;
    if (attachment.name === "video" && video === null)
      video = artifact(attachment.path, `video${extname(attachment.path) || ".webm"}`);
    else if (attachment.name === "trace" && trace === null) trace = artifact(attachment.path, "trace.zip");
    else if (attachment.contentType === "image/png") {
      const name = `${slug(attachment.name)}-${screenshots.length + 1}.png`;
      screenshots.push({ name: attachment.name, path: artifact(attachment.path, name) });
    }
  }

  return {
    id,
    title: spec.title,
    path,
    file: spec.file,
    line: spec.line,
    project: test.projectName,
    outcome: outcome[test.status],
    durationMs: Math.max(0, result.duration),
    retries: result.retry,
    steps: convertSteps(result.steps),
    errors: result.errors.map((e) => cleanText(e.message ?? "")).filter(Boolean),
    console: consoleLines(result),
    video,
    trace,
    screenshots,
  };
}

function walk(suite: ReportSuite, path: string[], visit: (spec: ReportSpec, path: string[]) => void) {
  for (const spec of suite.specs ?? []) visit(spec, path);
  for (const child of suite.suites ?? []) walk(child, [...path, child.title], visit);
}

export function convertReport(
  report: Report,
  options: { id: string; runner: Runner; trigger?: TheaterTrigger },
): { run: TheaterRun; files: FileCopy[] } {
  const files: FileCopy[] = [];
  const tests: TheaterTest[] = [];
  for (const fileSuite of report.suites) {
    walk(fileSuite, [], (spec, path) => {
      for (const test of spec.tests) {
        const converted = convertTest(spec, test, path, files);
        if (converted) tests.push(converted);
      }
    });
  }
  const totals = {
    passed: report.stats.expected,
    failed: report.stats.unexpected,
    flaky: report.stats.flaky,
    skipped: report.stats.skipped,
  };
  const run = TheaterRunSchema.parse({
    schemaVersion: SCHEMA_VERSION,
    kind: "theater-run",
    id: options.id,
    startedAt: new Date(report.stats.startTime).toISOString(),
    durationMs: Math.round(report.stats.duration),
    status: totals.failed > 0 ? "fail" : "pass",
    totals,
    playwright: report.config.version,
    runner: options.runner,
    ...(options.trigger ? { trigger: options.trigger } : {}),
    tests,
  });
  return { run, files };
}
