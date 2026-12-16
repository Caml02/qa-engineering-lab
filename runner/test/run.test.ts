import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALLOWED_TESTS, MAX_RUNS_PER_HOUR, handle } from "../api/run.ts";

const SITE = "https://qa-engineering-lab.vercel.app";
const env = { TURNSTILE_SITE_KEY: "site-key", TURNSTILE_SECRET_KEY: "secret", GITHUB_TOKEN: "token" };
const now = new Date("2026-12-16T09:00:00Z");

type Call = { url: string; init?: RequestInit };

/** A fake GitHub and Cloudflare. Records every call so the tests can check what would have been sent. */
function fakeServices(
  options: { runs?: { status: string; html_url: string }[]; human?: Partial<Record<string, unknown>> } = {},
) {
  const calls: Call[] = [];
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.includes("siteverify")) {
      return Response.json({
        success: true,
        hostname: "qa-engineering-lab.vercel.app",
        action: "run-test",
        ...options.human,
      });
    }
    if (url.includes("/runs?")) return Response.json({ workflow_runs: options.runs ?? [] });
    if (url.endsWith("/dispatches")) {
      return Response.json({
        workflow_run_id: 42,
        html_url: "https://github.com/Caml02/qa-engineering-lab/actions/runs/42",
      });
    }
    return new Response("not found", { status: 404 });
  }) as typeof fetch;
  return { calls, fetchImpl };
}

const post = (body: unknown, origin: string | null = SITE) =>
  new Request("https://qa-lab-runner.vercel.app/api/run", {
    method: "POST",
    headers: { "content-type": "application/json", ...(origin ? { origin } : {}) },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("Run it yourself function", () => {
  it("says it is not set up until all three keys exist, and never shows a secret", async () => {
    const { fetchImpl } = fakeServices();
    const off = await handle(new Request("https://x/api/run", { headers: { origin: SITE } }), {}, fetchImpl, now);
    expect(await off.json()).toEqual({ configured: false });
    const on = await handle(new Request("https://x/api/run", { headers: { origin: SITE } }), env, fetchImpl, now);
    const body = await on.text();
    expect(JSON.parse(body)).toMatchObject({ configured: true, siteKey: "site-key", remaining: MAX_RUNS_PER_HOUR });
    expect(body).not.toContain("secret");
    expect(body).not.toContain("token");
    expect(on.headers.get("access-control-allow-origin")).toBe(SITE);
  });

  it("starts the workflow with an approved test after the human check", async () => {
    const { calls, fetchImpl } = fakeServices();
    const response = await handle(post({ test: "full-order", token: "ok" }), env, fetchImpl, now);
    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ started: true, test: "full-order", runId: "42" });
    const dispatch = calls.find((call) => call.url.endsWith("/dispatches"));
    expect(dispatch?.url).toBe(
      "https://api.github.com/repos/Caml02/qa-engineering-lab/actions/workflows/visitor-run.yml/dispatches",
    );
    expect(JSON.parse(String(dispatch?.init?.body))).toEqual({
      ref: "main",
      inputs: { test: "full-order" },
      return_run_details: true,
    });
  });

  it("refuses anything outside the allowlist before calling any service", async () => {
    for (const test of ["rm -rf /", "search; echo", "", 5, null]) {
      const { calls, fetchImpl } = fakeServices();
      const response = await handle(post({ test, token: "ok" }), env, fetchImpl, now);
      expect(response.status).toBe(400);
      expect(calls).toEqual([]);
    }
    const { calls, fetchImpl } = fakeServices();
    expect((await handle(post("{not json", SITE), env, fetchImpl, now)).status).toBe(400);
    expect((await handle(post("x".repeat(5000), SITE), env, fetchImpl, now)).status).toBe(400);
    expect(calls).toEqual([]);
  });

  it("refuses other sites and failed human checks", async () => {
    const other = fakeServices();
    expect(
      (await handle(post({ test: "search", token: "ok" }, "https://evil.example"), env, other.fetchImpl, now)).status,
    ).toBe(403);
    expect((await handle(post({ test: "search", token: "ok" }, null), env, other.fetchImpl, now)).status).toBe(403);
    expect(other.calls).toEqual([]);

    for (const human of [{ success: false }, { hostname: "evil.example" }, { action: "other" }]) {
      const { calls, fetchImpl } = fakeServices({ human });
      const response = await handle(post({ test: "search", token: "ok" }), env, fetchImpl, now);
      expect(response.status).toBe(403);
      expect(calls.some((call) => call.url.endsWith("/dispatches"))).toBe(false);
    }
  });

  it("allows one visitor run at a time and a fixed number per hour", async () => {
    const busy = fakeServices({ runs: [{ status: "in_progress", html_url: "https://github.com/run/7" }] });
    const response = await handle(post({ test: "search", token: "ok" }), env, busy.fetchImpl, now);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "busy", runUrl: "https://github.com/run/7" });

    const full = fakeServices({
      runs: Array.from({ length: MAX_RUNS_PER_HOUR }, () => ({
        status: "completed",
        html_url: "https://github.com/run/1",
      })),
    });
    expect((await handle(post({ test: "search", token: "ok" }), env, full.fetchImpl, now)).status).toBe(429);
    expect(full.calls.some((call) => call.url.endsWith("/dispatches"))).toBe(false);
    expect(full.calls.find((call) => call.url.includes("/runs?"))?.url).toContain("created=>=2026-12-16T08:00:00.000Z");
  });

  it("offers the same tests as the workflow, each matching a Lab Shop test", () => {
    const workflow = readFileSync(new URL("../../.github/workflows/visitor-run.yml", import.meta.url), "utf8");
    const options = /options:\n((?:\s+- .+\n)+)/.exec(workflow)?.[1] ?? "";
    expect(
      options
        .split("\n")
        .map((line) => line.replace(/^\s+- /, "").trim())
        .filter(Boolean),
    ).toEqual([...ALLOWED_TESTS]);
    const spec = readFileSync(new URL("../../tests/e2e/specs/shop.spec.ts", import.meta.url), "utf8");
    for (const id of ALLOWED_TESTS) {
      const title = new RegExp(`${id}\\)\\s+TITLE="([^"]+)"`).exec(workflow)?.[1];
      expect(title, id).toBeDefined();
      expect(spec).toContain(`test("${title}"`);
    }
  });
});
