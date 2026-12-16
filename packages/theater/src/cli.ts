/**
 * Publishes a Playwright run to Test Theater.
 *
 *   node src/cli.ts --report <results.json> --out <dir> [--id <run id>] [--keep 10]
 *
 * <results.json> is Playwright's JSON report. Artifact paths inside it are absolute, as Playwright
 * writes them, so run this on the machine that ran the tests.
 */
import { appendFile, readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { TheaterTriggerSchema, type Runner, type TheaterTrigger } from "@qa-lab/results";
import { convertReport } from "./convert.ts";
import { publishRun } from "./publish.ts";
import { ReportSchema } from "./report.ts";

function runnerFromEnv(env: NodeJS.ProcessEnv): Runner {
  if (env.GITHUB_ACTIONS !== "true") return { kind: "local" };
  const runUrl =
    env.GITHUB_SERVER_URL && env.GITHUB_REPOSITORY && env.GITHUB_RUN_ID
      ? `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`
      : undefined;
  return {
    kind: "github-actions",
    ...(env.GITHUB_RUN_ID ? { runId: env.GITHUB_RUN_ID } : {}),
    ...(runUrl ? { runUrl } : {}),
    ...(env.GITHUB_SHA ? { commit: env.GITHUB_SHA } : {}),
  };
}

function defaultId(env: NodeJS.ProcessEnv, now: Date): string {
  if (env.GITHUB_RUN_ID) return `gh-${env.GITHUB_RUN_ID}-${env.GITHUB_RUN_ATTEMPT ?? "1"}`;
  return `local-${now
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, 14)}`;
}

/** --trigger wins; otherwise the GitHub event that started the workflow. */
export function triggerFrom(flag: string | undefined, env: NodeJS.ProcessEnv): TheaterTrigger | undefined {
  if (flag) return TheaterTriggerSchema.parse(flag);
  const byEvent: Record<string, TheaterTrigger> = { schedule: "schedule", push: "push", workflow_dispatch: "manual" };
  return env.GITHUB_EVENT_NAME ? byEvent[env.GITHUB_EVENT_NAME] : undefined;
}

async function main() {
  const { values } = parseArgs({
    options: {
      report: { type: "string" },
      out: { type: "string" },
      id: { type: "string" },
      keep: { type: "string" },
      trigger: { type: "string" },
    },
  });
  if (!values.report || !values.out) throw new Error("Usage: node src/cli.ts --report <results.json> --out <dir>");
  const keep = Number(values.keep ?? 10);
  if (!Number.isInteger(keep) || keep < 1) throw new Error("--keep must be a positive whole number");

  const report = ReportSchema.parse(JSON.parse(await readFile(values.report, "utf8")));
  const id = values.id ?? defaultId(process.env, new Date());
  const { run, files } = convertReport(report, {
    id,
    runner: runnerFromEnv(process.env),
    trigger: triggerFrom(values.trigger, process.env),
  });
  const result = await publishRun({ run, files, out: values.out, keep });

  const { totals } = run;
  const line = `Run ${run.id}: ${totals.passed} passed, ${totals.failed} failed, ${totals.flaky} flaky, ${totals.skipped} skipped. ${result.copied} files copied${result.skipped.length ? `, ${result.skipped.length} left out` : ""}. Keeping ${result.index.runs.length} runs.`;
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `### Test Theater\n\n${line}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
