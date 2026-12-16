import { describe, expect, it } from "vitest";
import { formatDuration, loadJson, loadTheaterIndex, orderTests, runFileUrl, traceViewerUrl } from "./theater";
import { TheaterIndexSchema } from "@qa-lab/results";

const base = "https://example.test/theater";
const respond = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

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
    expect([formatDuration(350), formatDuration(1_234), formatDuration(75_000)]).toEqual(["350 ms", "1.2 s", "1 min 15 s"]);
    const tests = [
      { id: "a", outcome: "passed" },
      { id: "b", outcome: "failed" },
      { id: "c", outcome: "flaky" },
      { id: "d", outcome: "passed" },
    ] as const;
    expect(orderTests(tests).map((t) => t.id)).toEqual(["b", "c", "a", "d"]);
  });
});
