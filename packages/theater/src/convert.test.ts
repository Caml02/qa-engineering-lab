import { describe, expect, it } from "vitest";
import { cleanText, convertReport, slug } from "./convert.ts";
import { triggerFrom } from "./cli.ts";
import { summarize } from "./publish.ts";
import { ReportSchema, type Report } from "./report.ts";

const runner = { kind: "local" } as const;

function report(overrides: Partial<Report["stats"]> = {}): Report {
  return ReportSchema.parse({
    config: { version: "1.66.0" },
    stats: {
      startTime: "2026-12-16T06:00:00.000Z",
      duration: 12_345.6,
      expected: 1,
      unexpected: 1,
      flaky: 0,
      skipped: 0,
      ...overrides,
    },
    suites: [
      {
        title: "shop.spec.ts",
        file: "shop.spec.ts",
        suites: [
          {
            title: "Lab Shop",
            file: "shop.spec.ts",
            specs: [
              {
                id: "abc123",
                title: "a full order",
                file: "shop.spec.ts",
                line: 60,
                tests: [
                  {
                    projectName: "chromium",
                    status: "unexpected",
                    results: [
                      {
                        retry: 0,
                        status: "failed",
                        duration: 900,
                        startTime: "2026-12-16T06:00:01.000Z",
                        errors: [],
                        attachments: [],
                      },
                      {
                        retry: 1,
                        status: "failed",
                        duration: 1_000,
                        startTime: "2026-12-16T06:00:03.000Z",
                        errors: [{ message: '\u001b[31mExpected: "$60.30"\u001b[39m' }],
                        steps: [
                          { title: "add two mugs", duration: 300, steps: [{ title: "click", duration: 20 }] },
                          { title: "QA10 takes 10% off", duration: 500, error: { message: 'Expected: "$60.30"' } },
                        ],
                        attachments: [
                          { name: "video", contentType: "video/webm", path: "/tmp/r/video.webm" },
                          { name: "trace", contentType: "application/zip", path: "/tmp/r/trace.zip" },
                          { name: "screenshot", contentType: "image/png", path: "/tmp/r/test-failed-1.png" },
                          {
                            name: "console-errors",
                            contentType: "text/plain",
                            body: Buffer.from("boom\nUncaught: bad").toString("base64"),
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
        specs: [
          {
            id: "def456",
            title: "opens the shop",
            file: "shop.spec.ts",
            line: 5,
            tests: [
              {
                projectName: "chromium",
                status: "expected",
                results: [
                  {
                    retry: 0,
                    status: "passed",
                    duration: 200,
                    startTime: "2026-12-16T06:00:00.500Z",
                    errors: [],
                    attachments: [],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });
}

describe("convertReport", () => {
  const { run, files } = convertReport(report(), { id: "gh-1-1", runner });

  it("summarizes the run from Playwright's stats", () => {
    expect(run).toMatchObject({
      id: "gh-1-1",
      kind: "theater-run",
      startedAt: "2026-12-16T06:00:00.000Z",
      durationMs: 12_346,
      status: "fail",
      totals: { passed: 1, failed: 1, flaky: 0, skipped: 0 },
      playwright: "1.66.0",
    });
    expect(run.tests.map((t) => t.title)).toEqual(["opens the shop", "a full order"]);
  });

  it("keeps the final attempt with its steps, errors, console and describe path", () => {
    const order = run.tests.find((t) => t.title === "a full order")!;
    expect(order).toMatchObject({
      id: "abc123-chromium",
      path: ["Lab Shop"],
      outcome: "failed",
      retries: 1,
      durationMs: 1_000,
    });
    expect(order.errors).toEqual(['Expected: "$60.30"']);
    expect(order.console).toEqual(["boom", "Uncaught: bad"]);
    expect(order.steps).toEqual([
      {
        title: "add two mugs",
        durationMs: 300,
        passed: true,
        steps: [{ title: "click", durationMs: 20, passed: true, steps: [] }],
      },
      { title: "QA10 takes 10% off", durationMs: 500, passed: false, error: 'Expected: "$60.30"', steps: [] },
    ]);
  });

  it("lists artifacts to copy under the test's own folder", () => {
    const order = run.tests.find((t) => t.title === "a full order")!;
    expect(order.video).toBe("abc123-chromium/video.webm");
    expect(order.trace).toBe("abc123-chromium/trace.zip");
    expect(order.screenshots).toEqual([{ name: "screenshot", path: "abc123-chromium/screenshot-1.png" }]);
    expect(files).toEqual([
      { from: "/tmp/r/video.webm", to: "abc123-chromium/video.webm" },
      { from: "/tmp/r/trace.zip", to: "abc123-chromium/trace.zip" },
      { from: "/tmp/r/test-failed-1.png", to: "abc123-chromium/screenshot-1.png" },
    ]);
  });

  it("passes a run whose only problems are flaky tests", () => {
    expect(convertReport(report({ unexpected: 0, flaky: 2 }), { id: "x", runner }).run.status).toBe("pass");
    // A visitor's run keeps its trigger in the run and in the index summary.
    const visitor = convertReport(report(), { id: "v", runner, trigger: "visitor" }).run;
    expect(visitor.trigger).toBe("visitor");
    expect(summarize(visitor).trigger).toBe("visitor");
    expect(triggerFrom(undefined, { GITHUB_EVENT_NAME: "schedule" })).toBe("schedule");
    expect(triggerFrom("visitor", { GITHUB_EVENT_NAME: "workflow_dispatch" })).toBe("visitor");
    expect(() => triggerFrom("anything", {})).toThrow();
  });

  it("rejects a report that is not Playwright's JSON format", () => {
    expect(() => ReportSchema.parse({ suites: "nope" })).toThrow();
  });
});

describe("helpers", () => {
  it("strips terminal colors and trims long text", () => {
    expect(cleanText("\u001b[2mexpected\u001b[22m  ")).toBe("expected");
    expect(cleanText("x".repeat(10), 5)).toBe("xxxx…");
  });

  it("makes folder-safe names", () => {
    expect(slug("Añadir al Carrito / Paso 1")).toBe("anadir-al-carrito-paso-1");
    expect(slug("../../etc")).toBe("etc");
    expect(slug("***")).toBe("item");
  });
});
