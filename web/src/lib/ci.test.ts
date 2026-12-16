import { describe, expect, it } from "vitest";
import { countsLine, loadCiIndex, runUrl, runVerdict, shortSha } from "./ci";
import type { CiRun } from "@qa-lab/results";

const respond = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

const run: CiRun = {
  id: "gh-1-1",
  startedAt: "2026-12-16T08:40:00.000Z",
  status: "pass",
  commit: { sha: "460ca62aaaaaaa", message: "test: one" },
  jobs: [{ name: "quality", outcome: "success" }],
  suites: [],
  runner: { kind: "github-actions", runUrl: "https://github.com/o/r/actions/runs/1" },
};

describe("CI evidence data", () => {
  it("loads a valid index and rejects a wrong one", async () => {
    const index = { schemaVersion: 1, generatedAt: "2026-12-16T08:45:00Z", runs: [run] };
    const loaded = await loadCiIndex("https://example.test/ci", respond(index));
    expect(loaded.state).toBe("ready");
    expect((await loadCiIndex("https://example.test/ci", respond({ runs: [{ id: "?" }] }))).state).toBe("invalid");
    expect((await loadCiIndex("https://example.test/ci", respond({}, 404))).state).toBe("unavailable");
  });

  it("formats counts, commits and the link to the CI run", () => {
    expect(countsLine({ passed: 3, failed: 1, flaky: 0, skipped: 2 }).en).toBe(
      "3 passed · 1 failed · 0 flaky · 2 skipped",
    );
    expect(shortSha(run.commit.sha)).toBe("460ca62");
    expect(runUrl(run)).toBe("https://github.com/o/r/actions/runs/1");
    expect(runUrl({ ...run, runner: { kind: "local" } })).toBeUndefined();
  });

  it("calls a run with a cancelled job and no failure incomplete, not failed", () => {
    expect(runVerdict(run)).toBe("passed");
    const cancelled: CiRun = {
      ...run,
      status: "fail",
      jobs: [
        { name: "quality", outcome: "success" },
        { name: "e2e", outcome: "cancelled" },
      ],
    };
    expect(runVerdict(cancelled)).toBe("incomplete");
    expect(runVerdict({ ...cancelled, jobs: [...cancelled.jobs, { name: "x", outcome: "failure" }] })).toBe("failed");
    const failedTest = {
      id: "e2e" as const,
      durationMs: 1,
      totals: { passed: 1, failed: 1, flaky: 0, skipped: 0 },
      groups: [],
      failures: ["t"],
    };
    expect(runVerdict({ ...cancelled, suites: [failedTest] })).toBe("failed");
    expect(runVerdict({ ...cancelled, jobs: [] })).toBe("failed");
  });
});
