import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { TheaterRunSummary } from "@qa-lab/results";
import { findVisitorRun, loadRunnerStatus, startVisitorRun, visitorTests } from "./runner";

const respond = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

const summary = (id: string, runId: string, startedAt: string, trigger?: "visitor"): TheaterRunSummary => ({
  id,
  startedAt,
  durationMs: 1000,
  status: "pass",
  totals: { passed: 1, failed: 0, flaky: 0, skipped: 0 },
  playwright: "1.66.0",
  runner: { kind: "github-actions", runId },
  ...(trigger ? { trigger } : {}),
});

describe("Run it yourself client", () => {
  it("offers the same tests as the function and the workflow", () => {
    const fn = readFileSync(new URL("../../../runner/api/run.ts", import.meta.url), "utf8");
    const ids = /ALLOWED_TESTS = \[([^\]]+)\]/
      .exec(fn)?.[1]
      ?.match(/"[^"]+"/g)
      ?.map((s) => s.slice(1, -1));
    expect(visitorTests.map((t) => t.id)).toEqual(ids);
    const workflow = readFileSync(new URL("../../../.github/workflows/visitor-run.yml", import.meta.url), "utf8");
    for (const test of visitorTests) expect(workflow).toContain(`${test.id}) TITLE="${test.title}"`);
  });

  it("reads the function's status and treats anything odd as unreachable", async () => {
    expect(await loadRunnerStatus("u", respond({ configured: false }))).toEqual({ configured: false });
    expect(
      await loadRunnerStatus("u", respond({ configured: true, siteKey: "k", remaining: 5, activeRunUrl: null })),
    ).toMatchObject({
      configured: true,
      remaining: 5,
    });
    expect(await loadRunnerStatus("u", respond({ configured: true }))).toEqual({ configured: "unreachable" });
    expect(await loadRunnerStatus("u", respond({}, 500))).toEqual({ configured: "unreachable" });
  });

  it("explains each refusal from the function", async () => {
    const started = {
      started: true,
      runId: "42",
      runUrl: "https://github.com/x/actions/runs/42",
      startedAt: "2026-12-16T09:00:00.000Z",
    };
    expect(await startVisitorRun("u", "search", "t", respond(started, 202))).toEqual({ ok: true, value: started });
    expect(
      await startVisitorRun("u", "search", "t", respond({ error: "busy", runUrl: "https://github.com/r/1" }, 409)),
    ).toEqual({
      ok: false,
      reason: "busy",
      runUrl: "https://github.com/r/1",
    });
    expect(await startVisitorRun("u", "search", "t", respond({ error: "hourly-limit" }, 429))).toEqual({
      ok: false,
      reason: "hourly-limit",
    });
    expect(await startVisitorRun("u", "search", "t", respond({ error: "anything" }, 500))).toEqual({
      ok: false,
      reason: "failed",
    });
  });

  it("finds the recording of the visitor's run", () => {
    const runs = [
      summary("gh-43-1", "43", "2026-12-16T09:05:00Z", "visitor"),
      summary("gh-42-1", "42", "2026-12-16T09:01:00Z", "visitor"),
    ];
    const at = "2026-12-16T09:00:00.000Z";
    expect(findVisitorRun(runs, { started: true, runId: "42", runUrl: null, startedAt: at })?.id).toBe("gh-42-1");
    expect(findVisitorRun(runs, { started: true, runId: "99", runUrl: null, startedAt: at })).toBeUndefined();
    expect(findVisitorRun(runs, { started: true, runId: null, runUrl: null, startedAt: at })?.id).toBe("gh-43-1");
    expect(
      findVisitorRun([summary("s", "1", "2026-12-16T09:05:00Z")], {
        started: true,
        runId: null,
        runUrl: null,
        startedAt: at,
      }),
    ).toBeUndefined();
  });
});
