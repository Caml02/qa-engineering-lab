import { describe, expect, it } from "vitest";
import { ageHours, formatHours, runMonitor, type MonitorDefinition } from "./core.ts";
import { NOW, jsonResponse } from "./test-helpers.ts";

const definition: MonitorDefinition = {
  info: {
    id: "unit-test",
    name: "Unit test",
    description: "Only used in tests",
    source: { name: "Example", url: "https://example.com/" },
    endpoint: "https://example.com/api",
    schedule: "Never",
  },
  budgetMs: 1_000,
  evaluate: ({ body }) => ({
    assertions: [{ name: "Has ok: true", passed: (body as { ok?: boolean }).ok === true }],
    observation: { label: "Value", value: 1, unit: "u", asOf: null },
  }),
};

/** A fake clock that advances by `step` milliseconds each time it is read. */
function steppingClock(step: number) {
  let t = 0;
  return () => (t += step) - step;
}

const base = { now: () => NOW, runner: { kind: "local" as const } };

describe("runMonitor", () => {
  it("passes when the source answers in time and every assertion holds", async () => {
    const check = await runMonitor(definition, { ...base, clock: steppingClock(120), fetch: async () => jsonResponse({ ok: true }) });
    expect(check.status).toBe("pass");
    expect(check.httpStatus).toBe(200);
    expect(check.durationMs).toBe(120);
    expect(check.startedAt).toBe(NOW.toISOString());
    expect(check.assertions.map((a) => a.name)).toEqual([
      "Responds with HTTP 200",
      "Returns a JSON body",
      "Responds within 1000 ms",
      "Has ok: true",
    ]);
    expect(check.observation?.value).toBe(1);
  });

  it("fails, without running source checks, on an HTTP error", async () => {
    const check = await runMonitor(definition, { ...base, clock: steppingClock(50), fetch: async () => jsonResponse({}, { status: 503 }) });
    expect(check.status).toBe("fail");
    expect(check.httpStatus).toBe(503);
    expect(check.assertions).toHaveLength(3);
    expect(check.observation).toBeNull();
  });

  it("fails when the body is not JSON", async () => {
    const check = await runMonitor(definition, { ...base, clock: steppingClock(50), fetch: async () => jsonResponse("<html>", { contentType: "text/html" }) });
    expect(check.status).toBe("fail");
    expect(check.assertions.find((a) => a.name === "Returns a JSON body")).toMatchObject({ passed: false, actual: "not JSON" });
  });

  it("fails when the source is slower than its budget", async () => {
    const check = await runMonitor(definition, { ...base, clock: steppingClock(1_500), fetch: async () => jsonResponse({ ok: true }) });
    expect(check.status).toBe("fail");
    expect(check.assertions.find((a) => a.name.startsWith("Responds within"))).toMatchObject({ passed: false, actual: "1500 ms" });
  });

  it("records an error when the source cannot be reached", async () => {
    const check = await runMonitor(definition, {
      ...base,
      clock: steppingClock(10),
      fetch: async () => {
        throw new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } });
      },
    });
    expect(check.status).toBe("error");
    expect(check.httpStatus).toBeNull();
    expect(check.error).toBe("fetch failed (ENOTFOUND)");
  });

  it("records a timeout as an error", async () => {
    const check = await runMonitor(definition, {
      ...base,
      timeoutMs: 20,
      fetch: (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        }),
    });
    expect(check.status).toBe("error");
    expect(check.error).toBe("No response within 20 ms");
  });

  it("sends a generic user agent and asks for JSON", async () => {
    let headers: Headers | undefined;
    await runMonitor(definition, {
      ...base,
      fetch: async (_url, init) => {
        headers = new Headers(init?.headers);
        return jsonResponse({ ok: true });
      },
    });
    expect(headers?.get("user-agent")).toBe("qa-engineering-lab-monitor/0.1");
    expect(headers?.get("accept")).toBe("application/json");
  });
});

describe("time helpers", () => {
  it("measures age in hours", () => {
    expect(ageHours("2026-03-10T10:00:00Z", NOW)).toBe(2);
    expect(ageHours(NOW.getTime() - 1_800_000, NOW)).toBe(0.5);
    expect(ageHours("not a date", NOW)).toBeNaN();
  });

  it("formats short and long ages", () => {
    expect(formatHours(0.25)).toBe("15 min");
    expect(formatHours(30)).toBe("30.0 h");
    expect(formatHours(Number.NaN)).toBe("unknown");
  });
});
