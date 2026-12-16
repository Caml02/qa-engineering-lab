import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { MonitorCheck } from "@qa-lab/results";
import { usdMxn } from "./monitors/frankfurter.ts";
import { appendCheck, buildSnapshot, emptyHistory, readHistory, writeJson } from "./store.ts";
import { NOW } from "./test-helpers.ts";

const info = usdMxn.info;

function check(i: number, status: MonitorCheck["status"] = "pass"): MonitorCheck {
  return {
    schemaVersion: 1,
    kind: "monitor-check",
    monitorId: info.id,
    startedAt: new Date(NOW.getTime() + i * 60_000).toISOString(),
    durationMs: 100 + i,
    httpStatus: 200,
    status,
    assertions: [],
    observation: { label: "Rate", value: i, unit: "MXN", asOf: null },
    runner: { kind: "local" },
  };
}

describe("history", () => {
  it("appends and keeps only the newest checks", () => {
    let history = emptyHistory(info);
    for (let i = 0; i < 5; i++) history = appendCheck(history, info, check(i), 3);
    expect(history.checks.map((c) => c.observation?.value)).toEqual([2, 3, 4]);
  });

  it("refuses a check from another monitor", () => {
    expect(() => appendCheck(emptyHistory(info), info, { ...check(0), monitorId: "other" })).toThrow(/cannot go/);
  });
});

describe("snapshot", () => {
  it("summarises each monitor that has checks and skips empty ones", () => {
    let history = emptyHistory(info);
    for (let i = 0; i < 4; i++) history = appendCheck(history, info, check(i, i === 3 ? "fail" : "pass"));
    const snapshot = buildSnapshot([history, emptyHistory({ ...info, id: "empty" })], NOW, 2);
    expect(snapshot.monitors).toHaveLength(1);
    const [entry] = snapshot.monitors;
    expect(entry?.latest.status).toBe("fail");
    expect(entry?.stats).toMatchObject({ checks: 4, passed: 3, passRate: 0.75 });
    expect(entry?.recent.map((p) => p.value)).toEqual([2, 3]);
  });
});

describe("files", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "monitors-"));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("starts an empty history when no file exists", async () => {
    expect((await readHistory(dir, info)).checks).toEqual([]);
  });

  it("round-trips a history through disk", async () => {
    const history = appendCheck(emptyHistory(info), info, check(1));
    await writeJson(dir, `${info.id}.json`, history);
    expect(await readHistory(dir, info)).toEqual(history);
    expect(await readFile(join(dir, `${info.id}.json`), "utf8")).toMatch(/\n$/);
  });

  it("refuses a history file that no longer matches the schema", async () => {
    await writeJson(dir, `${info.id}.json`, { schemaVersion: 99 });
    await expect(readHistory(dir, info)).rejects.toThrow();
  });
});
