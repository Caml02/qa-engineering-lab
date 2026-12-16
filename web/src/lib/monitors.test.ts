import { describe, expect, it } from "vitest";
import { formatAgo, formatPercent, formatValue, loadMonitorData } from "./monitors";

// Synthetic inputs for unit tests only.
const snapshot = {
  schemaVersion: 1,
  generatedAt: "2026-01-01T00:00:00.000Z",
  monitors: [],
};

function respond(body: unknown, status = 200): typeof fetch {
  return async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
}

describe("loadMonitorData", () => {
  it("returns a validated snapshot", async () => {
    const data = await loadMonitorData("https://example.com/latest.json", respond(snapshot));
    expect(data).toEqual({ state: "ready", snapshot });
  });

  it("reports a missing file as unavailable", async () => {
    expect(await loadMonitorData("x", respond("Not found", 404))).toEqual({
      state: "unavailable",
      reason: "The results file answered HTTP 404.",
    });
  });

  it("reports a network failure as unavailable", async () => {
    const failing: typeof fetch = async () => {
      throw new TypeError("Failed to fetch");
    };
    expect((await loadMonitorData("x", failing)).state).toBe("unavailable");
  });

  it("never shows a file that breaks the schema", async () => {
    expect((await loadMonitorData("x", respond({ schemaVersion: 2 }))).state).toBe("invalid");
    expect((await loadMonitorData("x", respond("{not json"))).state).toBe("invalid");
  });
});

describe("formatting", () => {
  it("formats values by unit", () => {
    expect(formatValue(3012.4, "USD/oz")).toBe("$3,012.40 / oz");
    expect(formatValue(0.08, "EUR")).toBe("€0.08");
    expect(formatValue(18.45123, "MXN")).toBe("18.4512 MXN");
    expect(formatValue(12, "events")).toBe("12 events");
    expect(formatValue(null, "MXN")).toBe("—");
  });

  it("formats relative times", () => {
    const now = new Date("2026-01-02T00:00:00Z");
    expect(formatAgo("2026-01-02T00:00:20Z", now)).toEqual({ en: "just now", es: "justo ahora" });
    expect(formatAgo("2026-01-01T23:55:00Z", now)).toEqual({ en: "5 min ago", es: "hace 5 min" });
    expect(formatAgo("2026-01-01T21:00:00Z", now)).toEqual({ en: "3 h ago", es: "hace 3 h" });
    expect(formatAgo("2025-12-30T00:00:00Z", now)).toEqual({ en: "3 days ago", es: "hace 3 días" });
  });

  it("formats pass rates", () => {
    expect(formatPercent(1)).toBe("100%");
    expect(formatPercent(0.875)).toBe("87.5%");
    expect(formatPercent(null)).toBe("—");
  });
});
