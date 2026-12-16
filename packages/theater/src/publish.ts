/**
 * Writes a converted run into the Test Theater folder of the data branch:
 *
 *   <out>/index.json              kept runs, newest first (what the dashboard lists)
 *   <out>/runs/<id>/run.json      one run
 *   <out>/runs/<id>/<test>/...    its videos, traces and screenshots
 *
 * Only the newest `keep` runs stay; older run folders are deleted, so the branch stays small.
 */
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  SCHEMA_VERSION,
  TheaterIndexSchema,
  TheaterRunSchema,
  type TheaterIndex,
  type TheaterRun,
  type TheaterRunSummary,
} from "@qa-lab/results";
import type { FileCopy } from "./convert.ts";

/** Files bigger than this are left out of the run rather than bloating the data branch. */
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

export function summarize(run: TheaterRun): TheaterRunSummary {
  const { id, startedAt, durationMs, status, totals, playwright, runner, trigger } = run;
  return { id, startedAt, durationMs, status, totals, playwright, runner, ...(trigger ? { trigger } : {}) };
}

async function size(path: string): Promise<number | null> {
  try {
    return (await stat(path)).size;
  } catch {
    return null;
  }
}

async function readIndex(path: string): Promise<TheaterIndex | null> {
  try {
    const parsed = TheaterIndexSchema.safeParse(JSON.parse(await readFile(path, "utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export type PublishResult = { index: TheaterIndex; copied: number; skipped: string[]; removed: string[] };

export async function publishRun(options: {
  run: TheaterRun;
  files: FileCopy[];
  out: string;
  keep: number;
  now?: Date;
}): Promise<PublishResult> {
  const { files, out, keep } = options;
  const run = structuredClone(options.run);
  const runDir = join(out, "runs", run.id);
  await rm(runDir, { recursive: true, force: true });

  // Copy artifacts; a missing or oversized file is dropped from the run, never pointed at.
  const skipped: string[] = [];
  let copied = 0;
  for (const file of files) {
    const bytes = await size(file.from);
    if (bytes === null || bytes > MAX_FILE_BYTES) {
      skipped.push(file.to);
      continue;
    }
    const target = join(runDir, file.to);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(file.from, target);
    copied++;
  }
  if (skipped.length > 0) {
    const gone = new Set(skipped);
    for (const test of run.tests) {
      if (test.video && gone.has(test.video)) test.video = null;
      if (test.trace && gone.has(test.trace)) test.trace = null;
      test.screenshots = test.screenshots.filter((shot) => !gone.has(shot.path));
    }
  }

  await mkdir(runDir, { recursive: true });
  await writeFile(join(runDir, "run.json"), `${JSON.stringify(TheaterRunSchema.parse(run), null, 2)}\n`);

  const indexPath = join(out, "index.json");
  const previous = (await readIndex(indexPath))?.runs ?? [];
  const runs = [summarize(run), ...previous.filter((r) => r.id !== run.id)]
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, keep);
  const index = TheaterIndexSchema.parse({
    schemaVersion: SCHEMA_VERSION,
    generatedAt: (options.now ?? new Date()).toISOString(),
    runs,
  });
  await writeFile(indexPath, `${JSON.stringify(index, null, 2)}\n`);

  // Delete run folders that are no longer listed.
  const kept = new Set(runs.map((r) => r.id));
  const removed: string[] = [];
  for (const entry of await readdir(join(out, "runs"), { withFileTypes: true })) {
    if (entry.isDirectory() && !kept.has(entry.name)) {
      await rm(join(out, "runs", entry.name), { recursive: true, force: true });
      removed.push(entry.name);
    }
  }
  return { index, copied, skipped, removed };
}
