import { describe, expect, it } from "vitest";
import {
  MonitorCheckSchema,
  MonitorsSnapshotSchema,
  ResultSchema,
  monitorStats,
  percentile,
  toPoint,
  type MonitorCheck,
} from "./index.ts";

// Inputs built by hand for these unit tests only. They are never published.
function check(overrides: Partial<MonitorCheck> = {}): MonitorCheck {
  return {
    schemaVersion: 1,
    kind: "monitor-check",
    monitorId: "unit-test",
    startedAt: "2026-01-01T00:00:00.000Z",
    durationMs: 100,
    httpStatus: 200,
    status: "pass",
    assertions: [{ name: "Responds with HTTP 200", passed: true }],
    observation: { label: "Value", value: 1, unit: "u", asOf: null },
    runner: { kind: "local" },
    ...overrides,
  };
}

describe("MonitorCheckSchema", () => {
  it("accepts a well-formed check", () => {
    expect(MonitorCheckSchema.parse(check())).toEqual(check());
  });

  it("rejects an unknown status", () => {
    expect(() => MonitorCheckSchema.parse({ ...check(), status: "ok" })).toThrow();
  });

  it("rejects a monitor id with spaces or capitals", () => {
    expect(() => MonitorCheckSchema.parse(check({ monitorId: "Gold Price" }))).toThrow();
  });

  it("rejects timestamps without a time zone", () => {
    expect(() => MonitorCheckSchema.parse(check({ startedAt: "2026-01-01 00:00" }))).toThrow();
  });

  it("is part of the result union", () => {
    expect(ResultSchema.parse(check()).kind).toBe("monitor-check");
  });
});

describe("percentile", () => {
  it("uses the nearest rank", () => {
    expect(percentile([10, 20, 30, 40], 50)).toBe(20);
    expect(percentile([10, 20, 30, 40], 95)).toBe(40);
    expect(percentile([5], 50)).toBe(5);
  });

  it("returns null for no values and rejects bad percentiles", () => {
    expect(percentile([], 50)).toBeNull();
    expect(() => percentile([1], 101)).toThrow(RangeError);
  });
});

describe("monitorStats", () => {
  it("is empty without checks", () => {
    expect(monitorStats([])).toEqual({ checks: 0, passed: 0, passRate: null, p50Ms: null, p95Ms: null, since: null });
  });

  it("counts passes and ignores errored checks for latency", () => {
    const stats = monitorStats([
      check({ durationMs: 100 }),
      check({ durationMs: 300, status: "fail", startedAt: "2026-01-02T00:00:00.000Z" }),
      check({ durationMs: 15_000, status: "error", httpStatus: null, observation: null }),
    ]);
    expect(stats.checks).toBe(3);
    expect(stats.passed).toBe(1);
    expect(stats.passRate).toBeCloseTo(1 / 3);
    expect(stats.p50Ms).toBe(100);
    expect(stats.p95Ms).toBe(300);
    expect(stats.since).toBe("2026-01-01T00:00:00.000Z");
  });
});

describe("toPoint and snapshot", () => {
  it("keeps only what the chart needs", () => {
    expect(toPoint(check())).toEqual({ t: "2026-01-01T00:00:00.000Z", status: "pass", durationMs: 100, value: 1 });
    expect(toPoint(check({ observation: null })).value).toBeNull();
  });

  it("validates a snapshot", () => {
    const snapshot = {
      schemaVersion: 1,
      generatedAt: "2026-01-01T00:00:00.000Z",
      monitors: [
        {
          monitor: {
            id: "unit-test",
            name: "Unit test",
            description: "Only used in tests",
            source: { name: "Example", url: "https://example.com" },
            endpoint: "https://example.com/api",
            schedule: "Every 3 hours",
          },
          latest: check(),
          stats: monitorStats([check()]),
          recent: [toPoint(check())],
        },
      ],
    };
    expect(MonitorsSnapshotSchema.parse(snapshot).monitors).toHaveLength(1);
  });
});
