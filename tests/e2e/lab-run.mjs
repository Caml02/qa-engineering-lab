#!/usr/bin/env node
// Runs one Lab Shop scenario on your machine, in a visible browser, and keeps its video and trace.
//
//   pnpm lab:run              list the scenarios
//   pnpm lab:run sign-in      run one (builds the site first if web/out is missing)
//   pnpm lab:run sign-in --headless
//   pnpm lab:run sign-in --debug     step through it line by line in the Playwright Inspector
//
// The scenario ids are the same ones visitors can start from the site: they are read from the
// Visitor run workflow, so the site, the runner function and this script never disagree.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");

export function readScenarios(workflow = readFileSync(join(root, ".github/workflows/visitor-run.yml"), "utf8")) {
  return [...workflow.matchAll(/^\s+([a-z0-9-]+)\) TITLE="([^"]+)" ;;$/gm)].map(([, id, title]) => ({ id, title }));
}

/** Playwright's --grep is a regular expression; match the test title exactly. */
export function grepFor(title) {
  return `${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`;
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  return result.status ?? 1;
}

function main(argv) {
  const scenarios = readScenarios();
  const [id, ...flags] = argv.filter((arg) => arg !== "--");
  const scenario = scenarios.find((s) => s.id === id);

  if (!scenario) {
    if (id) console.error(`Unknown scenario "${id}".\n`);
    console.log("Lab Shop scenarios:\n");
    for (const s of scenarios) console.log(`  ${s.id.padEnd(16)} ${s.title}`);
    console.log("\nRun one with: pnpm lab:run <id>   (add --headless to hide the browser, or --debug to go line by line)");
    return id ? 1 : 0;
  }

  if (!existsSync(join(root, "web/out/index.html"))) {
    console.log("Building the site first (web/out is missing)...");
    const built = run("pnpm", ["--filter", "web", "build"], root);
    if (built !== 0) return built;
  }

  console.log(`\nRunning: ${scenario.title}\n`);
  const args = ["exec", "playwright", "test", "-c", "theater.config.ts", "--grep", grepFor(scenario.title)];
  if (flags.includes("--debug")) args.push("--debug");
  else if (!flags.includes("--headless")) args.push("--headed");
  const status = run("pnpm", args, here);

  console.log(
    `\nVideo, trace and screenshots: tests/e2e/theater-results/artifacts\n` +
      `Open a trace with: pnpm --filter e2e exec playwright show-trace <path to trace.zip>`,
  );
  return status;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exit(main(process.argv.slice(2)));
}
