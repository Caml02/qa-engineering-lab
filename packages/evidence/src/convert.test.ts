import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildRun, cleanLine, e2eSuite, unitSuite } from "./convert.ts";
import { parseJobs, toUtc } from "./cli.ts";
import { publishCiRun } from "./publish.ts";
import { PlaywrightReportSchema, VitestReportSchema } from "./reports.ts";

const vitest = VitestReportSchema.parse({
  startTime: 1,
  testResults: [
    {
      name: "/repo/web/src/a.test.ts",
      startTime: 1_000,
      endTime: 1_250,
      assertionResults: [
        { fullName: "a works", status: "passed" },
        { fullName: "a breaks", status: "failed" },
        { fullName: "a later", status: "todo" },
      ],
    },
  ],
});

const playwright = PlaywrightReportSchema.parse({
  stats: { startTime: "2026-12-16T08:00:00.000Z", duration: 61_000 },
  suites: [
    {
      title: "shop.spec.ts",
      specs: [
        {
          title: "a full order",
          tests: [
            { projectName: "chromium", status: "expected" },
            { projectName: "mobile", status: "unexpected" },
          ],
        },
      ],
      suites: [
        {
          title: "Lab Shop",
          specs: [{ title: "search", tests: [{ projectName: "chromium", status: "flaky" }] }],
        },
      ],
    },
    { title: "content.spec.ts", specs: [{ title: "skip me", tests: [{ projectName: "mobile", status: "skipped" }] }] },
  ],
});

const commit = { sha: "abc1234", message: "feat: one\n\nbody" };
const runner = { kind: "github-actions" as const };

describe("CI evidence", () => {
  it("counts Vitest results per package and names failures", () => {
    const suite = unitSuite([{ name: "web", report: vitest }]);
    expect(suite).toEqual({
      id: "unit",
      durationMs: 250,
      totals: { passed: 1, failed: 1, flaky: 0, skipped: 1 },
      groups: [{ name: "web", passed: 1, failed: 1, flaky: 0, skipped: 1 }],
      failures: ["web: a breaks"],
    });
  });

  it("counts Playwright results per project, flaky and skipped apart", () => {
    const suite = e2eSuite(playwright);
    expect(suite.totals).toEqual({ passed: 1, failed: 1, flaky: 1, skipped: 1 });
    expect(suite.groups).toEqual([
      { name: "chromium", passed: 1, failed: 0, flaky: 1, skipped: 0 },
      { name: "mobile", passed: 0, failed: 1, flaky: 0, skipped: 1 },
    ]);
    expect(suite.failures).toEqual(["[mobile] shop.spec.ts › a full order"]);
    expect(suite.durationMs).toBe(61_000);
  });

  it("passes a run only when every job succeeded and nothing failed", () => {
    const jobs = parseJobs("quality=success,e2e=success");
    const clean = unitSuite([{ name: "web", report: { ...vitest, testResults: [] } }]);
    expect(
      buildRun({ id: "gh-1-1", startedAt: "2026-12-16T08:00:00Z", commit, jobs, suites: [clean], runner }).status,
    ).toBe("pass");
    const failing = buildRun({
      id: "gh-1-1",
      startedAt: "2026-12-16T08:00:00Z",
      commit,
      jobs,
      suites: [unitSuite([{ name: "web", report: vitest }])],
      runner,
    });
    expect(failing.status).toBe("fail");
    expect(failing.commit.message).toBe("feat: one");
    const skipped = buildRun({
      id: "gh-1-1",
      startedAt: "2026-12-16T08:00:00Z",
      commit,
      jobs: parseJobs("quality=failure,e2e=skipped"),
      suites: [],
      runner,
    });
    expect(skipped.status).toBe("fail");
    expect(() => parseJobs("quality=maybe")).toThrow();
  });

  it("stores start times in UTC so runs sort correctly", () => {
    expect(toUtc("2026-12-16T01:40:00-07:00")).toBe("2026-12-16T08:40:00.000Z");
    const now = new Date("2026-12-16T09:00:00Z");
    expect(toUtc(undefined, now)).toBe(now.toISOString());
    expect(toUtc("not a date", now)).toBe(now.toISOString());
  });

  it("cleans text to one bounded line", () => {
    expect(cleanLine("\u001b[31mred\u001b[39m line\nsecond")).toBe("red line");
    expect(cleanLine("x".repeat(200), 10)).toBe(`${"x".repeat(9)}…`);
  });

  it("keeps the newest runs and replaces a re-run", async () => {
    const out = await mkdtemp(join(tmpdir(), "evidence-"));
    const make = (id: string, day: string) =>
      buildRun({
        id,
        startedAt: `2026-12-${day}T00:00:00.000Z`,
        commit,
        jobs: parseJobs("quality=success"),
        suites: [],
        runner,
      });
    await writeFile(join(out, "index.json"), "not json");
    await publishCiRun({ run: make("r1", "13"), out, keep: 2 });
    await publishCiRun({ run: make("r2", "14"), out, keep: 2 });
    await publishCiRun({ run: make("r3", "15"), out, keep: 2 });
    const index = await publishCiRun({ run: { ...make("r3", "15"), status: "fail" }, out, keep: 2 });
    expect(index.runs.map((r) => [r.id, r.status])).toEqual([
      ["r3", "fail"],
      ["r2", "pass"],
    ]);
    expect(JSON.parse(await readFile(join(out, "index.json"), "utf8")).runs).toHaveLength(2);
  });
});
