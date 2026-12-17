"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Crosshair, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { L } from "@/components/site/l";
import { challenges, type Challenge } from "@/content/learn/locators/challenges";
import { sandboxHtml } from "@/content/learn/locators/sandbox";
import { sourceLines } from "@/content/learn/locators/source";
import { runLocator, type Mode, type Outcome } from "@/lib/locators";
import type { Text } from "@/lib/i18n";

const lines = sourceLines(sandboxHtml);

const modes: { id: Mode; label: string; field: Text; examples: string[] }[] = [
  {
    id: "css",
    label: "CSS",
    field: { en: "CSS selector", es: "Selector CSS" },
    examples: [".menu .item", "tbody tr:first-child td", 'input[type="email"]'],
  },
  {
    id: "xpath",
    label: "XPath",
    field: { en: "XPath expression", es: "Expresión XPath" },
    examples: ["//button", "//td[text()='Ana']/..", "//tr[td[text()='A-1003']]//button"],
  },
  {
    id: "playwright",
    label: "Playwright",
    field: { en: "Playwright locator", es: "Localizador de Playwright" },
    examples: [
      "page.getByRole('button', { name: 'Cancel' }).click()",
      "page.getByLabel('Email')",
      "page.getByRole('row').filter({ hasText: 'Sofia' })",
    ],
  },
];

/** The sandbox page, parsed once in the browser, and its elements in document order. */
function useSandbox() {
  const ref = useRef<{ doc: Document; elements: Element[] } | null>(null);
  return useCallback(() => {
    if (!ref.current) {
      const doc = new DOMParser().parseFromString(sandboxHtml, "text/html");
      ref.current = { doc, elements: [...doc.body.querySelectorAll("*")] };
    }
    return ref.current;
  }, []);
}

function describe(element: Element) {
  const attrs = [...element.attributes].map((a) => `${a.name}="${a.value}"`).join(" ");
  const text = (element.textContent ?? "").replace(/\s+/g, " ").trim();
  const tag = element.tagName.toLowerCase();
  return `<${tag}${attrs ? ` ${attrs}` : ""}>${text.length > 40 ? `${text.slice(0, 40)}…` : text}`;
}

/** Locator practice: try CSS, XPath and Playwright locators on a small page and see what they find. */
export function LocatorLab() {
  const sandbox = useSandbox();
  const [highlight, setHighlight] = useState<number[]>([]);
  const preview = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const marked = new Set(highlight);
    preview.current?.querySelectorAll("*").forEach((element, index) => {
      if (marked.has(index)) element.setAttribute("data-match", "");
      else element.removeAttribute("data-match");
    });
  }, [highlight]);

  const run = useCallback(
    (mode: Mode, input: string) => {
      const { doc, elements } = sandbox();
      const outcome = runLocator(doc, mode, input);
      const indexes = outcome.ok ? outcome.elements.map((e) => elements.indexOf(e)) : [];
      setHighlight(indexes);
      return { outcome, indexes, target: (css: string) => [...doc.querySelectorAll(css)].map((e) => elements.indexOf(e)) };
    },
    [sandbox],
  );

  const marked = new Set(highlight);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
        <section aria-labelledby="sandbox-page" className="rounded-xl border bg-card p-4">
          <h2 id="sandbox-page" className="mb-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
            <L en="The practice page" es="La página de práctica" />
          </h2>
          <div
            ref={preview}
            inert
            data-testid="sandbox-preview"
            className="flex flex-col gap-4 text-sm [&_[data-match]]:rounded-sm [&_[data-match]]:outline-2 [&_[data-match]]:outline-offset-2 [&_[data-match]]:outline-[var(--brand)] [&_[data-match]]:outline-solid [&_a]:underline [&_button]:rounded-md [&_button]:border [&_button]:px-2 [&_button]:py-0.5 [&_form]:flex [&_form]:flex-col [&_form]:gap-1 [&_h2]:font-medium [&_input]:rounded-md [&_input]:border [&_input]:bg-background [&_input]:px-2 [&_input]:py-1 [&_nav]:flex [&_nav]:gap-4 [&_table]:w-full [&_td]:border-t [&_td]:py-1 [&_th]:text-left [&_th]:font-mono [&_th]:text-xs [&_th]:text-muted-foreground"
            dangerouslySetInnerHTML={{ __html: sandboxHtml }}
          />
        </section>
        <section aria-labelledby="sandbox-source" className="rounded-xl border bg-card p-4">
          <h2 id="sandbox-source" className="mb-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
            <L en="Its HTML" es="Su HTML" />
          </h2>
          <pre tabIndex={0} className="max-h-80 overflow-auto font-mono text-xs leading-5" data-testid="sandbox-source">
            {lines.map((line, i) => (
              <div
                key={i}
                data-match={line.element !== null && marked.has(line.element) ? "" : undefined}
                className="whitespace-pre data-[match]:bg-[var(--brand)]/20 data-[match]:text-foreground"
              >
                {"  ".repeat(Math.max(0, line.depth))}
                {line.text}
              </div>
            ))}
          </pre>
        </section>
      </div>

      <div className="flex flex-col gap-8">
        <Playground run={run} />
        <section aria-labelledby="challenges" className="flex flex-col gap-4">
          <h2 id="challenges" className="text-lg font-semibold">
            <L en={`Challenges (${challenges.length})`} es={`Retos (${challenges.length})`} />
          </h2>
          <ol className="flex flex-col gap-4">
            {challenges.map((challenge, index) => (
              <ChallengeCard key={challenge.id} challenge={challenge} index={index} run={run} />
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

type Run = (mode: Mode, input: string) => { outcome: Outcome; indexes: number[]; target: (css: string) => number[] };

function OutcomeLines({ outcome }: { outcome: Outcome }) {
  if (!outcome.ok) {
    return (
      <p className="text-sm text-destructive" data-testid="locator-error">
        {outcome.error}
      </p>
    );
  }
  const n = outcome.elements.length;
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="font-mono" data-testid="locator-count">
        <L en={`${n} ${n === 1 ? "element matches" : "elements match"}`} es={`${n} ${n === 1 ? "elemento coincide" : "elementos coinciden"}`} />
      </p>
      {outcome.strict ? (
        <p className="text-destructive" data-testid="locator-strict">
          {outcome.strict}
        </p>
      ) : null}
      {outcome.note ? <p className="text-success">{outcome.note}</p> : null}
      {n > 0 ? (
        <ul className="flex flex-col gap-1 font-mono text-xs text-muted-foreground">
          {outcome.elements.slice(0, 8).map((element, i) => (
            <li key={i} className="truncate">
              {describe(element)}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Playground({ run }: { run: Run }) {
  const [mode, setMode] = useState<Mode>("css");
  const [input, setInput] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const current = modes.find((m) => m.id === mode)!;

  const update = (nextMode: Mode, nextInput: string) => {
    setMode(nextMode);
    setInput(nextInput);
    const { outcome: next } = run(nextMode, nextInput);
    setOutcome(nextInput.trim() ? next : null);
  };

  return (
    <section aria-labelledby="playground" className="flex flex-col gap-3 rounded-xl border bg-card p-4" data-testid="playground">
      <h2 id="playground" className="flex items-center gap-2 text-lg font-semibold">
        <Crosshair className="size-5" aria-hidden="true" />
        <L en="Try a locator" es="Prueba un localizador" />
      </h2>
      <p className="text-sm text-muted-foreground">
        <L
          en="Type a locator and the matching elements light up on the practice page as you type. Messages are in English, like Playwright's."
          es="Escribe un localizador y los elementos que coinciden se marcan en la página de práctica mientras escribes. Los mensajes están en inglés, como los de Playwright."
        />
      </p>
      <div role="group" aria-labelledby="locator-type" className="flex flex-wrap items-center gap-2">
        <span id="locator-type" className="text-sm text-muted-foreground">
          <L en="Type:" es="Tipo:" />
        </span>
        {modes.map((m) => (
          <Button
            key={m.id}
            type="button"
            size="sm"
            variant={mode === m.id ? "default" : "outline"}
            aria-pressed={mode === m.id}
            onClick={() => update(m.id, "")}
          >
            {m.label}
          </Button>
        ))}
      </div>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">
          <L {...current.field} />
        </span>
        <input
          value={input}
          onChange={(event) => update(mode, event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="rounded-md border bg-background px-3 py-2 font-mono text-sm"
          data-testid="playground-input"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted-foreground">
          <L en="Examples:" es="Ejemplos:" />
        </span>
        {current.examples.map((example) => (
          <button
            key={example}
            type="button"
            className="rounded-md border px-2 py-0.5 font-mono hover:bg-muted"
            onClick={() => update(mode, example)}
          >
            {example}
          </button>
        ))}
      </div>
      <div aria-live="polite">{outcome ? <OutcomeLines outcome={outcome} /> : null}</div>
    </section>
  );
}

type Verdict = { solved: boolean; outcome: Outcome };

function ChallengeCard({ challenge, index, run }: { challenge: Challenge; index: number; run: Run }) {
  const [input, setInput] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const field = modes.find((m) => m.id === challenge.mode)!;

  const check = () => {
    const { outcome, indexes, target } = run(challenge.mode, input);
    const wanted = target(challenge.target);
    const solved =
      outcome.ok &&
      outcome.strict === null &&
      indexes.length === wanted.length &&
      indexes.every((i) => wanted.includes(i));
    setVerdict({ solved, outcome });
  };

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4" data-testid={`challenge-${challenge.id}`}>
      <p className="font-medium">
        <span className="mr-2 font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
        <span className="mr-2 rounded border px-1.5 py-0.5 font-mono text-xs">{field.label}</span>
        <L {...challenge.goal} />
      </p>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <label className="sr-only" htmlFor={`challenge-input-${challenge.id}`}>
          <L {...field.field} />
        </label>
        <input
          id={`challenge-input-${challenge.id}`}
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            setVerdict(null);
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-md border bg-background px-3 py-2 font-mono text-sm"
        />
        <Button type="submit" size="sm" disabled={input.trim() === ""}>
          <L en="Check" es="Revisar" />
        </Button>
      </form>
      {verdict ? (
        <div className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-3 text-sm" role="status">
          <p className={`flex items-center gap-2 font-medium ${verdict.solved ? "text-success" : "text-destructive"}`}>
            {verdict.solved ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <XCircle className="size-4" aria-hidden="true" />}
            {verdict.solved ? <L en="Right" es="Correcto" /> : <L en="Not yet" es="Aún no" />}
          </p>
          {verdict.solved ? null : <OutcomeLines outcome={verdict.outcome} />}
          {verdict.solved ? null : (
            <p>
              <L en="A correct answer: " es="Una respuesta correcta: " />
              <code className="font-mono text-xs break-all" data-testid="challenge-answer">
                {challenge.answer}
              </code>
            </p>
          )}
          <p className="text-muted-foreground">
            <L en="Why: " es="Por qué: " />
            <L {...challenge.why} />
          </p>
        </div>
      ) : null}
    </li>
  );
}
