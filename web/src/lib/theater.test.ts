import { describe, expect, it } from "vitest";
import {
  formatDuration,
  formatPercent,
  loadJson,
  loadTheaterIndex,
  orderTests,
  runFileUrl,
  theaterStats,
  traceViewerUrl,
} from "./theater";
import type { TheaterRunSummary } from "@qa-lab/results";
import { TheaterIndexSchema } from "@qa-lab/results";

const base = "https://example.test/theater";
const respond = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

describe("theater data", () => {
  it("loads a valid index", async () => {
    const index = { schemaVersion: 1, generatedAt: "2026-12-16T06:00:00Z", runs: [] };
    expect(await loadTheaterIndex(base, respond(index))).toEqual({ state: "ready", value: index });
  });

  it("reports a missing file and never shows a wrong one", async () => {
    expect((await loadTheaterIndex(base, respond({}, 404))).state).toBe("unavailable");
    expect((await loadJson(base, TheaterIndexSchema, respond({ runs: "?" }))).state).toBe("invalid");
    const failing = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    expect((await loadTheaterIndex(base, failing)).state).toBe("unavailable");
  });

  it("builds file and trace viewer links", () => {
    expect(runFileUrl(base, "gh-1-1", "abc-chromium/video.webm")).toBe(`${base}/runs/gh-1-1/abc-chromium/video.webm`);
    expect(traceViewerUrl(`${base}/runs/r/t.zip`)).toBe(
      "https://trace.playwright.dev/?trace=https%3A%2F%2Fexample.test%2Ftheater%2Fruns%2Fr%2Ft.zip",
    );
  });

  it("formats durations and puts failures first", () => {
    expect([formatDuration(350), formatDuration(1_234), formatDuration(75_000)]).toEqual([
      "350 ms",
      "1.2 s",
      "1 min 15 s",
    ]);
    const tests = [
      { id: "a", outcome: "passed" },
      { id: "b", outcome: "failed" },
      { id: "c", outcome: "flaky" },
      { id: "d", outcome: "passed" },
    ] as const;
    expect(orderTests(tests).map((t) => t.id)).toEqual(["b", "c", "a", "d"]);
  });

  it("computes overview numbers only from recorded runs", () => {
    const summary = (id: string, durationMs: number, totals: TheaterRunSummary["totals"]): TheaterRunSummary => ({
      id,
      startedAt: "2026-12-16T06:00:00Z",
      durationMs,
      status: totals.failed ? "fail" : "pass",
      totals,
      playwright: "1.66.0",
      runner: { kind: "github-actions" },
    });
    expect(theaterStats([])).toBeNull();
    const stats = theaterStats([
      summary("r3", 4_000, { passed: 3, failed: 1, flaky: 1, skipped: 2 }),
      summary("r2", 10_000, { passed: 5, failed: 0, flaky: 0, skipped: 0 }),
      summary("r1", 6_000, { passed: 5, failed: 0, flaky: 0, skipped: 0 }),
    ]);
    expect(stats).toMatchObject({ passRate: 0.8, executed: 15, flaky: 1, medianMs: 6_000, runs: 3 });
    expect(stats?.latest.id).toBe("r3");
    expect(theaterStats([summary("r", 1, { passed: 0, failed: 0, flaky: 0, skipped: 4 })])?.passRate).toBeNull();
    expect([formatPercent(0.8), formatPercent(1), formatPercent(2 / 3)]).toEqual(["80%", "100%", "66.7%"]);
  });
});
