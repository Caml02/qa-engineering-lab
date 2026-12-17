"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, FlaskConical, Loader2, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { L } from "@/components/site/l";
import { useLocale } from "@/components/site/use-preferences";
import { site } from "@/content/site";
import {
  findVisitorRun,
  loadRunnerStatus,
  startVisitorRun,
  visitorTests,
  type RunnerStatus,
  type Started,
  type StartResult,
  type VisitorTestId,
} from "@/lib/runner";
import { loadTheaterIndex } from "@/lib/theater";

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widgetId: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const POLL_MS = 15_000;
const POLL_FOR_MS = 15 * 60_000;

/** Loads Cloudflare Turnstile once, only after a visitor asks to run a test. */
function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    script.onerror = () => reject(new Error("turnstile failed to load"));
    document.head.appendChild(script);
  });
}

type Phase =
  | { name: "idle" }
  | { name: "verifying" }
  | { name: "starting" }
  | { name: "refused"; result: Extract<StartResult, { ok: false }> }
  | { name: "started"; started: Started; recordingId: string | null; gaveUp: boolean };

const refusal: Record<Extract<StartResult, { ok: false }>["reason"], { en: string; es: string }> = {
  busy: {
    en: "Another visitor's run is going right now. Try again when it ends.",
    es: "Ahora mismo corre la prueba de otro visitante. Intenta de nuevo cuando termine.",
  },
  "hourly-limit": {
    en: "The visitor runs for this hour are used up. Try again later.",
    es: "Ya se usaron las corridas de visitantes de esta hora. Intenta más tarde.",
  },
  "human-check-failed": {
    en: "The human check did not pass. Try again.",
    es: "La verificación humana no pasó. Intenta de nuevo.",
  },
  "not-configured": { en: "Run it yourself is not switched on yet.", es: "Pruébalo tú aún no está activado." },
  failed: {
    en: "The run could not be started. Try again later.",
    es: "No se pudo lanzar la corrida. Intenta más tarde.",
  },
};

export function RunItYourself() {
  const { locale } = useLocale();
  const [status, setStatus] = useState<RunnerStatus | null>(null);
  const [test, setTest] = useState<VisitorTestId>("search");
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  // The Lab page links here with ?test=<id> to preselect a scenario.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const wanted = new URLSearchParams(window.location.search).get("test");
      const match = visitorTests.find((t) => t.id === wanted);
      if (match) setTest(match.id);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    let active = true;
    loadRunnerStatus(site.runnerUrl).then((value) => {
      if (active) setStatus(value);
    });
    return () => {
      active = false;
    };
  }, []);

  // After a start, look for the recording in Test Theater until it appears.
  const started = phase.name === "started" && !phase.recordingId && !phase.gaveUp ? phase.started : null;
  useEffect(() => {
    if (!started) return;
    let active = true;
    const until = Date.now() + POLL_FOR_MS;
    const check = async () => {
      const index = await loadTheaterIndex(site.theaterDataUrl);
      if (!active) return;
      const found = index.state === "ready" ? findVisitorRun(index.value.runs, started) : undefined;
      if (found) setPhase({ name: "started", started, recordingId: found.id, gaveUp: false });
      else if (Date.now() > until) setPhase({ name: "started", started, recordingId: null, gaveUp: true });
    };
    const timer = window.setInterval(check, POLL_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [started]);

  const ready = status?.configured === true && !status.activeRunUrl && status.remaining !== 0 && !status.error;
  // Switched off or out of reach: say so, and offer the recordings and the local command instead.
  const off = status?.configured === false || status?.configured === "unreachable";
  const busyPhase = phase.name === "verifying" || phase.name === "starting";

  async function run() {
    if (status?.configured !== true || !widget.current) return;
    setPhase({ name: "verifying" });
    let turnstile: Turnstile;
    try {
      turnstile = await loadTurnstile();
    } catch {
      setPhase({ name: "refused", result: { ok: false, reason: "failed" } });
      return;
    }
    if (widgetId.current) turnstile.remove(widgetId.current);
    widgetId.current = turnstile.render(widget.current, {
      sitekey: status.siteKey,
      action: "run-test",
      language: locale,
      callback: async (token: string) => {
        setPhase({ name: "starting" });
        const result = await startVisitorRun(site.runnerUrl, test, token);
        if (widgetId.current) turnstile.remove(widgetId.current);
        widgetId.current = null;
        setPhase(
          result.ok
            ? { name: "started", started: result.value, recordingId: null, gaveUp: false }
            : { name: "refused", result },
        );
      },
      "error-callback": () => setPhase({ name: "refused", result: { ok: false, reason: "human-check-failed" } }),
    });
  }

  return (
    <section
      aria-labelledby="run-it-yourself"
      className="flex flex-col gap-4 rounded-xl border bg-card p-4"
      data-testid="run-it-yourself"
    >
      <div className="flex flex-col gap-1">
        <h2 id="run-it-yourself" className="flex items-center gap-2 font-medium">
          <FlaskConical className="size-4 text-brand" aria-hidden="true" />
          <L en="Run it yourself" es="Pruébalo tú" />
        </h2>
        <p className="text-sm text-muted-foreground">
          <L
            en="Pick one Lab Shop test. GitHub Actions records it with video and trace, and the recording shows up here in a few minutes. One visitor run at a time."
            es="Elige una prueba de Lab Shop. GitHub Actions la graba con video y trace, y la grabación aparece aquí en unos minutos. Una corrida de visitante a la vez."
          />
        </p>
      </div>

      <fieldset
        className="flex flex-col gap-2"
        disabled={(!ready && !off) || busyPhase || phase.name === "started"}
      >
        <legend className="sr-only">
          <L en="Test to run" es="Prueba a correr" />
        </legend>
        {visitorTests.map((option) => (
          <label key={option.id} className="flex items-center gap-2 text-sm has-[:disabled]:opacity-60">
            <input
              type="radio"
              name="visitor-test"
              value={option.id}
              checked={test === option.id}
              onChange={() => setTest(option.id)}
              className="accent-[var(--brand)]"
            />
            <L {...option.label} />
          </label>
        ))}
      </fieldset>

      {off ? (
        <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4" data-testid="runner-offline">
          <p className="text-sm" aria-live="polite" data-testid="runner-status">
            <StatusLine status={status} />
          </p>
          <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm text-muted-foreground">
            <li>
              <L
                en="Watch a recorded run of the Lab Shop tests below: the video, every step and its trace."
                es="Mira abajo una corrida grabada de las pruebas de Lab Shop: el video, cada paso y su trace."
              />
            </li>
            <li className="flex flex-col gap-2">
              <span className="flex items-center gap-2">
                <Terminal className="size-4" aria-hidden="true" />
                <L
                  en="Or run the test you picked on your own computer, in a browser you can see:"
                  es="O corre en tu computadora la prueba que elegiste, en un navegador que puedes ver:"
                />
              </span>
              <pre
                tabIndex={0}
                className="overflow-x-auto rounded-md border bg-muted/50 px-3 py-2 font-mono text-xs text-foreground"
              >
                <code data-testid="local-command">
                  {`git clone ${site.repoUrl}\ncd qa-engineering-lab\npnpm install\npnpm lab:run ${test}`}
                </code>
              </pre>
            </li>
          </ol>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={run} disabled={!ready || busyPhase || phase.name === "started"}>
            {busyPhase ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            <L en="Run this test" es="Correr esta prueba" />
          </Button>
          <p className="text-sm text-muted-foreground" aria-live="polite" data-testid="runner-status">
            <StatusLine status={status} />
          </p>
        </div>
      )}

      <div ref={widget} data-testid="human-check" />

      {phase.name === "verifying" ? (
        <p className="text-sm">
          <L en="Confirm you're human to start the run." es="Confirma que eres humano para lanzar la corrida." />
        </p>
      ) : null}
      {phase.name === "refused" ? (
        <p className="text-sm text-destructive" aria-live="assertive" data-testid="runner-refusal">
          <L {...refusal[phase.result.reason]} />{" "}
          {phase.result.runUrl ? <ActionsLink href={phase.result.runUrl} /> : null}
        </p>
      ) : null}
      {phase.name === "started" ? (
        <div className="flex flex-col gap-1 text-sm" aria-live="polite" data-testid="visitor-run">
          {phase.recordingId ? (
            <a
              href={`/dashboard/runs/?run=${phase.recordingId}`}
              className="font-medium text-brand underline underline-offset-4"
            >
              <L en="The recording is ready. Watch it" es="La grabación está lista. Mírala" />
            </a>
          ) : phase.gaveUp ? (
            <L
              en="The recording is taking longer than usual. The CI run below shows where it is."
              es="La grabación tarda más de lo normal. La corrida del CI de abajo muestra en qué va."
            />
          ) : (
            <span className="flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <L
                en="Started. GitHub Actions is recording the test now."
                es="Lanzada. GitHub Actions está grabando la prueba."
              />
            </span>
          )}
          {phase.started.runUrl ? <ActionsLink href={phase.started.runUrl} /> : null}
        </div>
      ) : null}
    </section>
  );
}

function ActionsLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-brand underline underline-offset-4"
    >
      <L en="Follow the live log on GitHub Actions" es="Seguir el log en vivo en GitHub Actions" />
      <ExternalLink className="size-3.5" aria-hidden="true" />
    </a>
  );
}

function StatusLine({ status }: { status: RunnerStatus | null }) {
  if (status === null) return <L en="Checking the run service…" es="Revisando el servicio de corridas…" />;
  if (status.configured === "unreachable")
    return (
      <L
        en="Starting a test from the site isn't available right now. Meanwhile:"
        es="Iniciar una prueba desde el sitio no está disponible ahora. Mientras tanto:"
      />
    );
  if (status.configured === false)
    return (
      <L
        en="Starting a test from the site isn't switched on yet. Meanwhile:"
        es="Iniciar una prueba desde el sitio aún no está activado. Mientras tanto:"
      />
    );
  if (status.error) return <L en="GitHub can't be reached right now." es="GitHub no responde ahora." />;
  if (status.activeRunUrl) {
    return (
      <>
        <L en="A visitor run is going now." es="Ahora corre la prueba de un visitante." />{" "}
        <ActionsLink href={status.activeRunUrl} />
      </>
    );
  }
  if (status.remaining === undefined || status.limit === undefined) return null;
  return (
    <L
      en={`${status.remaining} of ${status.limit} visitor runs left this hour.`}
      es={`Quedan ${status.remaining} de ${status.limit} corridas de visitante esta hora.`}
    />
  );
}
