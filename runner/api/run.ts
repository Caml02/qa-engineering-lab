/**
 * "Run it yourself": the only server-side piece of the lab, deployed as one Vercel Function
 * (project qa-lab-runner, Hobby plan). See docs/RUN_IT_YOURSELF.md and ADR 0006.
 *
 *   GET  /api/run  -> whether the button is set up, the public Turnstile site key, and how many
 *                     visitor runs are left this hour.
 *   POST /api/run  -> { test, token }: checks the Turnstile token, the hourly limit and that no
 *                     visitor run is already going, then starts the Visitor run workflow with
 *                     one test id from the allowlist. Nothing a visitor sends becomes a command.
 *
 * Secrets live only in this project's environment variables: TURNSTILE_SECRET_KEY and
 * GITHUB_TOKEN (fine-grained, this repository only, Actions read and write).
 */

export const REPO = "Caml02/qa-engineering-lab";
export const WORKFLOW = "visitor-run.yml";
export const MAX_RUNS_PER_HOUR = 6;
export const ALLOWED_ORIGINS = ["https://qa-engineering-lab.vercel.app"];
/** Must match the choice list in .github/workflows/visitor-run.yml (checked by a unit test). */
export const ALLOWED_TESTS = [
  "search",
  "sold-out",
  "stock-limit",
  "full-order",
  "quantity-menu",
  "sign-in",
  "wrong-password",
  "lockout",
] as const;
export type AllowedTest = (typeof ALLOWED_TESTS)[number];

type Env = Partial<
  Record<"TURNSTILE_SITE_KEY" | "TURNSTILE_SECRET_KEY" | "GITHUB_TOKEN" | "EXTRA_ALLOWED_ORIGIN", string>
>;
type Fetch = typeof fetch;

export const isAllowedTest = (value: unknown): value is AllowedTest =>
  typeof value === "string" && (ALLOWED_TESTS as readonly string[]).includes(value);

export function allowedOrigins(env: Env): string[] {
  const extra = env.EXTRA_ALLOWED_ORIGIN;
  return extra && /^https:\/\/[a-z0-9.-]+$/.test(extra) ? [...ALLOWED_ORIGINS, extra] : ALLOWED_ORIGINS;
}

const json = (body: unknown, status: number, origin: string | null, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...(origin ? { "access-control-allow-origin": origin, vary: "Origin" } : {}),
      ...extra,
    },
  });

const github = (env: Env, fetchImpl: Fetch, path: string, init: RequestInit = {}) =>
  fetchImpl(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      "x-github-api-version": "2022-11-28",
      "user-agent": "qa-lab-runner",
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
  });

export type Usage = { used: number; remaining: number; activeRunUrl: string | null };

/** Visitor runs started in the last hour, and the one still going, if any. */
export async function usage(env: Env, fetchImpl: Fetch, now: Date): Promise<Usage> {
  const since = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
  const response = await github(env, fetchImpl, `/actions/workflows/${WORKFLOW}/runs?per_page=100&created=>=${since}`);
  if (!response.ok) throw new Error(`GitHub answered ${response.status} when listing runs`);
  const body = (await response.json()) as { workflow_runs?: { status?: string; html_url?: string }[] };
  const runs = body.workflow_runs ?? [];
  const active = runs.find((run) => run.status !== "completed");
  return {
    used: runs.length,
    remaining: Math.max(0, MAX_RUNS_PER_HOUR - runs.length),
    activeRunUrl: active?.html_url ?? null,
  };
}

/** Cloudflare's server-side check of the widget token. The hostname must be the lab's own site. */
export async function verifyTurnstile(
  env: Env,
  fetchImpl: Fetch,
  token: string,
  ip: string | null,
  origins: string[],
): Promise<boolean> {
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY ?? "", response: token });
  if (ip) form.set("remoteip", ip);
  const response = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form,
  });
  if (!response.ok) return false;
  const result = (await response.json()) as { success?: boolean; hostname?: string; action?: string };
  const hosts = origins.map((origin) => new URL(origin).hostname);
  return result.success === true && result.action === "run-test" && hosts.includes(result.hostname ?? "");
}

export async function handle(
  request: Request,
  env: Env,
  fetchImpl: Fetch = fetch,
  now = new Date(),
): Promise<Response> {
  const requestOrigin = request.headers.get("origin");
  const origins = allowedOrigins(env);
  const origin = requestOrigin && origins.includes(requestOrigin) ? requestOrigin : null;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: origin ? 204 : 403,
      headers: origin
        ? {
            "access-control-allow-origin": origin,
            "access-control-allow-methods": "GET, POST",
            "access-control-allow-headers": "content-type",
            "access-control-max-age": "600",
            vary: "Origin",
          }
        : {},
    });
  }

  const configured = Boolean(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY && env.GITHUB_TOKEN);

  if (request.method === "GET") {
    if (!configured) return json({ configured: false }, 200, origin);
    try {
      const { remaining, activeRunUrl } = await usage(env, fetchImpl, now);
      // Cached for a few seconds at Vercel's edge so page views do not each call GitHub.
      return json(
        { configured: true, siteKey: env.TURNSTILE_SITE_KEY, limit: MAX_RUNS_PER_HOUR, remaining, activeRunUrl },
        200,
        origin,
        { "cache-control": "public, max-age=0, s-maxage=15" },
      );
    } catch {
      return json({ configured: true, siteKey: env.TURNSTILE_SITE_KEY, error: "github-unavailable" }, 200, origin);
    }
  }

  if (request.method !== "POST") return json({ error: "method-not-allowed" }, 405, origin, { allow: "GET, POST" });
  // Browsers always send Origin on a cross-site POST; anything else is not the lab's page.
  if (!origin) return json({ error: "origin-not-allowed" }, 403, null);
  if (!configured) return json({ error: "not-configured" }, 503, origin);

  const text = await request.text();
  if (text.length > 4096) return json({ error: "bad-request" }, 400, origin);
  let body: { test?: unknown; token?: unknown };
  try {
    body = JSON.parse(text) as typeof body;
  } catch {
    return json({ error: "bad-request" }, 400, origin);
  }
  if (!isAllowedTest(body.test)) return json({ error: "unknown-test" }, 400, origin);
  if (typeof body.token !== "string" || body.token.length === 0 || body.token.length > 2048) {
    return json({ error: "human-check-failed" }, 403, origin);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  if (!(await verifyTurnstile(env, fetchImpl, body.token, ip, origins))) {
    return json({ error: "human-check-failed" }, 403, origin);
  }

  let current: Usage;
  try {
    current = await usage(env, fetchImpl, now);
  } catch {
    return json({ error: "github-unavailable" }, 502, origin);
  }
  if (current.activeRunUrl) return json({ error: "busy", runUrl: current.activeRunUrl }, 409, origin);
  if (current.remaining === 0) return json({ error: "hourly-limit" }, 429, origin);

  const dispatch = await github(env, fetchImpl, `/actions/workflows/${WORKFLOW}/dispatches`, {
    method: "POST",
    body: JSON.stringify({ ref: "main", inputs: { test: body.test }, return_run_details: true }),
  });
  if (!dispatch.ok) return json({ error: "github-unavailable" }, 502, origin);
  let runUrl: string | null = null;
  let runId: string | null = null;
  if (dispatch.status === 200) {
    const details = (await dispatch.json().catch(() => ({}))) as { workflow_run_id?: number; html_url?: string };
    runUrl =
      typeof details.html_url === "string" && details.html_url.startsWith("https://github.com/")
        ? details.html_url
        : null;
    runId = typeof details.workflow_run_id === "number" ? String(details.workflow_run_id) : null;
  }
  return json({ started: true, test: body.test, runId, runUrl, startedAt: now.toISOString() }, 202, origin);
}

export default {
  fetch(request: Request) {
    return handle(request, process.env as Env);
  },
};
