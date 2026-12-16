import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  MonitorHistorySchema,
  MonitorsSnapshotSchema,
  SCHEMA_VERSION,
  monitorStats,
  toPoint,
  type MonitorCheck,
  type MonitorHistory,
  type MonitorInfo,
  type MonitorsSnapshot,
} from "@qa-lab/results";

/** About two months of history at one check every three hours. */
export const MAX_CHECKS = 500;
/** One week of points for the dashboard sparkline. */
export const RECENT_POINTS = 56;

export function emptyHistory(info: MonitorInfo): MonitorHistory {
  return { schemaVersion: SCHEMA_VERSION, monitor: info, checks: [] };
}

/** Adds a check, keeps the newest MAX_CHECKS and refreshes the monitor description. */
export function appendCheck(history: MonitorHistory, info: MonitorInfo, check: MonitorCheck, max = MAX_CHECKS): MonitorHistory {
  if (check.monitorId !== info.id) throw new Error(`Check for ${check.monitorId} cannot go in the history of ${info.id}`);
  const checks = [...history.checks, check].slice(-max);
  return MonitorHistorySchema.parse({ schemaVersion: SCHEMA_VERSION, monitor: info, checks });
}

export function buildSnapshot(histories: readonly MonitorHistory[], generatedAt: Date, recent = RECENT_POINTS): MonitorsSnapshot {
  return MonitorsSnapshotSchema.parse({
    schemaVersion: SCHEMA_VERSION,
    generatedAt: generatedAt.toISOString(),
    monitors: histories
      .filter((history) => history.checks.length > 0)
      .map((history) => ({
        monitor: history.monitor,
        latest: history.checks.at(-1),
        stats: monitorStats(history.checks),
        recent: history.checks.slice(-recent).map(toPoint),
      })),
  });
}

export async function readHistory(dir: string, info: MonitorInfo): Promise<MonitorHistory> {
  let text: string;
  try {
    text = await readFile(join(dir, `${info.id}.json`), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyHistory(info);
    throw error;
  }
  // A history file that no longer matches the schema is a bug to fix, not data to drop.
  return MonitorHistorySchema.parse(JSON.parse(text));
}

/** Writes through a temporary file so a crash never leaves half a file behind. */
export async function writeJson(dir: string, name: string, value: unknown): Promise<void> {
  await mkdir(dir, { recursive: true });
  const target = join(dir, name);
  const temporary = `${target}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporary, target);
}
