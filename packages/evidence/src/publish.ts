/**
 * Adds a CI run to <out>/index.json (newest first) and keeps only the newest `keep` runs.
 * A broken or missing index starts a new one rather than blocking the publish.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { CiIndexSchema, CiRunSchema, SCHEMA_VERSION, type CiIndex, type CiRun } from "@qa-lab/results";

async function readIndex(path: string): Promise<CiIndex | null> {
  try {
    const parsed = CiIndexSchema.safeParse(JSON.parse(await readFile(path, "utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function publishCiRun(options: { run: CiRun; out: string; keep: number; now?: Date }): Promise<CiIndex> {
  const run = CiRunSchema.parse(options.run);
  const path = join(options.out, "index.json");
  const previous = (await readIndex(path))?.runs ?? [];
  const runs = [run, ...previous.filter((r) => r.id !== run.id)]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, options.keep);
  const index = CiIndexSchema.parse({
    schemaVersion: SCHEMA_VERSION,
    generatedAt: (options.now ?? new Date()).toISOString(),
    runs,
  });
  await mkdir(options.out, { recursive: true });
  await writeFile(path, `${JSON.stringify(index, null, 2)}\n`);
  return index;
}
