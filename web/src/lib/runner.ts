import type { TheaterRunSummary } from "@qa-lab/results";
import { z } from "zod";
import type { Text } from "./i18n";

/**
 * Client side of Run it yourself. The visitor picks one of these tests; the function
 * (runner/api/run.ts) and the workflow (visitor-run.yml) accept only the same ids.
 */
export const visitorTests = [
  {
    id: "search",
    title: "a shopper finds products by search and category",
    label: { en: "Search and filter products", es: "Buscar y filtrar productos" },
  },
  {
    id: "sold-out",
    title: "a sold-out product cannot be added",
    label: { en: "A sold-out product cannot be added", es: "Un producto agotado no se puede agregar" },
  },
  {
    id: "stock-limit",
    title: "the cart stops at the stock limit and the header count follows it",
    label: { en: "The cart stops at the stock limit", es: "El carrito se detiene en el límite de stock" },
  },
  {
    id: "full-order",
    title: "a full order: cart, coupon, free shipping and checkout",
    label: { en: "A full order with coupon and checkout", es: "Un pedido completo con cupón y pago" },
  },
  {
    id: "quantity-menu",
    title: "the cart can be changed with the quantity menu",
    label: { en: "Change the cart with the quantity menu", es: "Cambiar el carrito con el menú de cantidad" },
  },
  {
    id: "sign-in",
    title: "a shopper signs in with the demo account",
    label: { en: "Sign in with the demo account", es: "Iniciar sesión con la cuenta de demostración" },
  },
  {
    id: "wrong-password",
    title: "a wrong password is refused and says how many tries are left",
    label: { en: "A wrong password is refused", es: "Una contraseña incorrecta se rechaza" },
  },
  {
    id: "lockout",
    title: "three wrong passwords lock the sign-in",
    label: { en: "Three wrong passwords lock the sign-in", es: "Tres contraseñas incorrectas bloquean el acceso" },
  },
] as const satisfies readonly { id: string; title: string; label: Text }[];

export type VisitorTestId = (typeof visitorTests)[number]["id"];

const StatusSchema = z.union([
  z.object({ configured: z.literal(false) }),
  z.object({
    configured: z.literal(true),
    siteKey: z.string().min(1).max(200),
    limit: z.number().int().positive().optional(),
    remaining: z.number().int().nonnegative().optional(),
    activeRunUrl: z.url().nullable().optional(),
    error: z.string().optional(),
  }),
]);
export type RunnerStatus = z.infer<typeof StatusSchema> | { configured: "unreachable" };

export async function loadRunnerStatus(url: string, fetchImpl: typeof fetch = fetch): Promise<RunnerStatus> {
  try {
    const response = await fetchImpl(url, { cache: "no-store" });
    if (!response.ok) return { configured: "unreachable" };
    const parsed = StatusSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : { configured: "unreachable" };
  } catch {
    return { configured: "unreachable" };
  }
}

const StartedSchema = z.object({
  started: z.literal(true),
  runId: z.string().regex(/^\d+$/).nullable(),
  runUrl: z.url().nullable(),
  startedAt: z.iso.datetime(),
});
export type Started = z.infer<typeof StartedSchema>;

export type StartResult =
  | { ok: true; value: Started }
  | {
      ok: false;
      reason: "busy" | "hourly-limit" | "human-check-failed" | "not-configured" | "failed";
      runUrl?: string;
    };

export async function startVisitorRun(
  url: string,
  test: VisitorTestId,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<StartResult> {
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ test, token }),
    });
  } catch {
    return { ok: false, reason: "failed" };
  }
  const body: unknown = await response.json().catch(() => null);
  if (response.ok) {
    const parsed = StartedSchema.safeParse(body);
    return parsed.success ? { ok: true, value: parsed.data } : { ok: false, reason: "failed" };
  }
  const error = z.object({ error: z.string(), runUrl: z.url().optional() }).safeParse(body);
  const known = ["busy", "hourly-limit", "human-check-failed", "not-configured"] as const;
  const reason = known.find((k) => error.success && error.data.error === k) ?? "failed";
  return { ok: false, reason, ...(error.success && error.data.runUrl ? { runUrl: error.data.runUrl } : {}) };
}

/**
 * The recording of a visitor run once it reaches Test Theater: matched by the Actions run id
 * when GitHub returned one, otherwise the newest visitor run that started after the click.
 */
export function findVisitorRun(runs: TheaterRunSummary[], started: Started): TheaterRunSummary | undefined {
  if (started.runId) return runs.find((run) => run.runner.runId === started.runId);
  const since = Date.parse(started.startedAt) - 60_000;
  return runs.find((run) => run.trigger === "visitor" && Date.parse(run.startedAt) >= since);
}
