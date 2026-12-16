import type { Assertion, MonitorCheck, MonitorInfo, Observation, Runner } from "@qa-lab/results";
import { MonitorCheckSchema, SCHEMA_VERSION } from "@qa-lab/results";

/** What a monitor's evaluate function receives once the HTTP call has finished. */
export type HttpResult = {
  status: number;
  contentType: string | null;
  /** Parsed JSON, or undefined when the body was not valid JSON. */
  body: unknown;
};

export type Evaluation = {
  assertions: Assertion[];
  observation: Observation | null;
};

export type MonitorDefinition = {
  info: MonitorInfo;
  /** Slower than this counts as a failed check. */
  budgetMs: number;
  /** Checks specific to this source. Only called for an HTTP 200 with a JSON body. */
  evaluate(result: HttpResult, now: Date): Evaluation;
};

export type RunOptions = {
  fetch?: typeof globalThis.fetch;
  /** Wall clock, injectable for tests. */
  now?: () => Date;
  /** Monotonic clock in milliseconds, injectable for tests. */
  clock?: () => number;
  timeoutMs?: number;
  runner: Runner;
};

/** A generic client name, so no personal details are sent to the providers. */
export const USER_AGENT = "qa-engineering-lab-monitor/0.1";

export function assertion(name: string, passed: boolean, expected?: string, actual?: string): Assertion {
  return {
    name,
    passed,
    ...(expected === undefined ? {} : { expected }),
    ...(actual === undefined ? {} : { actual }),
  };
}

/** Hours between a timestamp and now. NaN when the timestamp cannot be parsed. */
export function ageHours(timestamp: string | number, now: Date): number {
  const time = typeof timestamp === "number" ? timestamp : Date.parse(timestamp);
  return (now.getTime() - time) / 3_600_000;
}

export function formatHours(hours: number): string {
  if (Number.isNaN(hours)) return "unknown";
  return hours < 1 ? `${Math.round(hours * 60)} min` : `${hours.toFixed(1)} h`;
}

/**
 * Runs one monitor: calls its endpoint once, measures the response time and records
 * every assertion. A failing assertion makes the check "fail"; a check that could not
 * reach the source at all is "error". Both are real outcomes and are stored as such.
 */
export async function runMonitor(definition: MonitorDefinition, options: RunOptions): Promise<MonitorCheck> {
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const now = options.now ?? (() => new Date());
  const clock = options.clock ?? (() => performance.now());
  const timeoutMs = options.timeoutMs ?? 15_000;

  const startedAt = now();
  const t0 = clock();
  const base = {
    schemaVersion: SCHEMA_VERSION,
    kind: "monitor-check" as const,
    monitorId: definition.info.id,
    startedAt: startedAt.toISOString(),
    runner: options.runner,
  };

  let status: number;
  let contentType: string | null;
  let text: string;
  try {
    const response = await fetchImpl(definition.info.endpoint, {
      headers: { accept: "application/json", "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(timeoutMs),
    });
    status = response.status;
    contentType = response.headers.get("content-type");
    text = await response.text();
  } catch (error) {
    const durationMs = Math.round(clock() - t0);
    const reason = error instanceof Error && error.name === "TimeoutError" ? `No response within ${timeoutMs} ms` : describeError(error);
    return MonitorCheckSchema.parse({
      ...base,
      durationMs,
      httpStatus: null,
      status: "error",
      error: reason,
      assertions: [assertion("Source responds", false, "an HTTP response", reason)],
      observation: null,
    });
  }
  const durationMs = Math.round(clock() - t0);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    body = undefined;
  }

  const assertions: Assertion[] = [
    assertion("Responds with HTTP 200", status === 200, "200", String(status)),
    assertion("Returns a JSON body", body !== undefined, "valid JSON", body === undefined ? "not JSON" : "valid JSON"),
    assertion(
      `Responds within ${definition.budgetMs} ms`,
      durationMs <= definition.budgetMs,
      `≤ ${definition.budgetMs} ms`,
      `${durationMs} ms`,
    ),
  ];

  let observation: Observation | null = null;
  if (status === 200 && body !== undefined) {
    const evaluation = definition.evaluate({ status, contentType, body }, startedAt);
    assertions.push(...evaluation.assertions);
    observation = evaluation.observation;
  }

  return MonitorCheckSchema.parse({
    ...base,
    durationMs,
    httpStatus: status,
    status: assertions.every((a) => a.passed) ? "pass" : "fail",
    assertions,
    observation,
  });
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    const cause = (error as Error & { cause?: unknown }).cause;
    const code = cause && typeof cause === "object" && "code" in cause ? ` (${String(cause.code)})` : "";
    return `${error.message}${code}`;
  }
  return String(error);
}

/** Turns zod issues into one short line for an assertion. */
export function describeIssues(issues: readonly { path: PropertyKey[]; message: string }[]): string {
  return issues
    .slice(0, 3)
    .map((issue) => `${issue.path.map(String).join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
}
