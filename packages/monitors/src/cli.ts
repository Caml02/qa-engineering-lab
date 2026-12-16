/**
 * Runs every monitor once and stores the results.
 *
 *   node src/cli.ts --out <dir>
 *
 * Writes <dir>/<monitor>.json (history) and <dir>/latest.json (what the dashboard reads).
 * Failed checks are results, not crashes: the process exits 0 unless something is broken.
 */
import { appendFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import type { Runner } from "@qa-lab/results";
import { runMonitor } from "./core.ts";
import { monitors } from "./monitors/index.ts";
import { appendCheck, buildSnapshot, readHistory, writeJson } from "./store.ts";
import { summaryMarkdown } from "./summary.ts";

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

async function main() {
  const { values } = parseArgs({ options: { out: { type: "string" } } });
  if (!values.out) throw new Error("Usage: node src/cli.ts --out <dir>");
  const out = values.out;
  const runner = runnerFromEnv(process.env);

  const results = [];
  const histories = [];
  // One request at a time: these are free services and deserve gentle use.
  for (const definition of monitors) {
    const check = await runMonitor(definition, { runner });
    const history = appendCheck(await readHistory(out, definition.info), definition.info, check);
    await writeJson(out, `${definition.info.id}.json`, history);
    histories.push(history);
    results.push({ info: definition.info, check });
    console.log(`${check.status.padEnd(5)} ${definition.info.id} ${check.httpStatus ?? "-"} ${check.durationMs}ms`);
  }

  await writeJson(out, "latest.json", buildSnapshot(histories, new Date()));

  const markdown = summaryMarkdown(results);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
  else console.log(`\n${markdown}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
