/**
 * Publishes CI evidence for one run of the CI workflow.
 *
 *   node src/cli.ts --out <dir> --jobs quality=success,e2e=failure
 *     [--unit <package>=<vitest.json> ...] [--e2e <playwright.json>] [--keep 30]
 *
 * The commit message is read from the COMMIT_MESSAGE environment variable. A report that is
 * missing (its job failed before writing it) is left out; the job outcome still shows.
 */
import { access, appendFile, readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { CiJobOutcomeSchema, type CiSuite, type Runner } from "@qa-lab/results";
import { buildRun, e2eSuite, unitSuite } from "./convert.ts";
import { publishCiRun } from "./publish.ts";
import { PlaywrightReportSchema, VitestReportSchema } from "./reports.ts";

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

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

/** GitHub gives the commit time with the author's offset; the index sorts on UTC text. */
export function toUtc(text: string | undefined, now = new Date()): string {
  const time = text ? new Date(text) : now;
  return Number.isNaN(time.getTime()) ? now.toISOString() : time.toISOString();
}

export function parseJobs(text: string) {
  return text
    .split(",")
    .filter(Boolean)
    .map((pair) => {
      const [name, outcome] = pair.split("=");
      if (!name) throw new Error(`--jobs entry "${pair}" needs a name`);
      return { name, outcome: CiJobOutcomeSchema.parse(outcome) };
    });
}

async function main() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      jobs: { type: "string" },
      unit: { type: "string", multiple: true },
      e2e: { type: "string" },
      keep: { type: "string" },
    },
  });
  if (!values.out || !values.jobs) throw new Error("Usage: node src/cli.ts --out <dir> --jobs <name=outcome,...>");
  const keep = Number(values.keep ?? 30);
  if (!Number.isInteger(keep) || keep < 1) throw new Error("--keep must be a positive whole number");

  const unitReports = [];
  for (const entry of values.unit ?? []) {
    const [name, path] = entry.split("=");
    if (!name || !path) throw new Error(`--unit "${entry}" must be <package>=<path>`);
    if (!(await exists(path))) continue;
    unitReports.push({ name, report: VitestReportSchema.parse(JSON.parse(await readFile(path, "utf8"))) });
  }
  const suites: CiSuite[] = [];
  if (unitReports.length > 0) suites.push(unitSuite(unitReports, process.env.GITHUB_WORKSPACE));
  if (values.e2e && (await exists(values.e2e))) {
    suites.push(e2eSuite(PlaywrightReportSchema.parse(JSON.parse(await readFile(values.e2e, "utf8")))));
  }

  const env = process.env;
  const sha = env.GITHUB_SHA ?? "0000000";
  const run = buildRun({
    id: env.GITHUB_RUN_ID ? `gh-${env.GITHUB_RUN_ID}-${env.GITHUB_RUN_ATTEMPT ?? "1"}` : `local-${Date.now()}`,
    startedAt: toUtc(env.RUN_STARTED_AT),
    commit: {
      sha,
      message: env.COMMIT_MESSAGE ?? "",
      ...(env.GITHUB_SERVER_URL && env.GITHUB_REPOSITORY
        ? { url: `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/commit/${sha}` }
        : {}),
    },
    jobs: parseJobs(values.jobs),
    suites,
    runner: runnerFromEnv(env),
  });
  const index = await publishCiRun({ run, out: values.out, keep });

  const counts = suites.map((s) => `${s.id}: ${s.totals.passed} passed, ${s.totals.failed} failed`).join("; ");
  const line = `CI run ${run.id} (${run.status}) for ${sha.slice(0, 7)}. ${counts || "No test reports."} Keeping ${index.runs.length} runs.`;
  console.log(line);
  if (env.GITHUB_STEP_SUMMARY) await appendFile(env.GITHUB_STEP_SUMMARY, `### CI evidence\n\n${line}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
