import { mkdtemp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SCHEMA_VERSION, TheaterIndexSchema, type TheaterRun } from "@qa-lab/results";
import { publishRun } from "./publish.ts";

function run(id: string, startedAt: string, video: string | null = null): TheaterRun {
  return {
    schemaVersion: SCHEMA_VERSION,
    kind: "theater-run",
    id,
    startedAt,
    durationMs: 1000,
    status: "pass",
    totals: { passed: 1, failed: 0, flaky: 0, skipped: 0 },
    playwright: "1.66.0",
    runner: { kind: "local" },
    tests: [
      {
        id: "t1-chromium",
        title: "opens the shop",
        path: [],
        file: "shop.spec.ts",
        line: 1,
        project: "chromium",
        outcome: "passed",
        durationMs: 100,
        retries: 0,
        steps: [],
        errors: [],
        console: [],
        video,
        trace: null,
        screenshots: [],
      },
    ],
  };
}

describe("publishRun", () => {
  it("writes the run with its files and keeps only the newest runs", async () => {
    const root = await mkdtemp(join(tmpdir(), "theater-"));
    const out = join(root, "theater");
    const video = join(root, "video.webm");
    await writeFile(video, "fake video bytes");

    for (const [i, day] of ["10", "11", "12"].entries()) {
      await publishRun({ run: run(`r${i}`, `2026-12-${day}T00:00:00.000Z`), files: [], out, keep: 2 });
    }
    const result = await publishRun({
      run: run("r3", "2026-12-13T00:00:00.000Z", "t1-chromium/video.webm"),
      files: [{ from: video, to: "t1-chromium/video.webm" }],
      out,
      keep: 2,
    });

    expect(result.index.runs.map((r) => r.id)).toEqual(["r3", "r2"]);
    expect(result.copied).toBe(1);
    expect((await readdir(join(out, "runs"))).sort()).toEqual(["r2", "r3"]);
    expect(await readFile(join(out, "runs/r3/t1-chromium/video.webm"), "utf8")).toBe("fake video bytes");
    const index = TheaterIndexSchema.parse(JSON.parse(await readFile(join(out, "index.json"), "utf8")));
    expect(index.runs).toHaveLength(2);
  });

  it("drops a missing file from the run instead of linking to nothing", async () => {
    const out = join(await mkdtemp(join(tmpdir(), "theater-")), "theater");
    await mkdir(out, { recursive: true });
    const result = await publishRun({
      run: run("r1", "2026-12-13T00:00:00.000Z", "t1-chromium/video.webm"),
      files: [{ from: "/nope/video.webm", to: "t1-chromium/video.webm" }],
      out,
      keep: 5,
    });
    expect(result.skipped).toEqual(["t1-chromium/video.webm"]);
    const saved = JSON.parse(await readFile(join(out, "runs/r1/run.json"), "utf8")) as TheaterRun;
    expect(saved.tests[0]?.video).toBeNull();
  });

  it("starts a fresh index when the old one is unreadable", async () => {
    const out = join(await mkdtemp(join(tmpdir(), "theater-")), "theater");
    await mkdir(out, { recursive: true });
    await writeFile(join(out, "index.json"), "{ not json");
    const result = await publishRun({ run: run("r1", "2026-12-13T00:00:00.000Z"), files: [], out, keep: 5 });
    expect(result.index.runs.map((r) => r.id)).toEqual(["r1"]);
  });
});
