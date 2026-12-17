import { ExternalLink, Monitor, Terminal } from "lucide-react";
import { L } from "@/components/site/l";
import { repoPath } from "@/content/site";
import { walkthrough, walkthroughTitle } from "@/content/learn/sign-in-walkthrough";

/** The sign-in test, one line of code next to what it does on screen and why it is written that way. */
export function Walkthrough() {
  return (
    <section aria-labelledby="walkthrough-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="walkthrough-title" className="text-lg font-semibold">
          <L en="Read a real test, one line at a time" es="Lee una prueba real, línea por línea" />
        </h2>
        <p className="text-sm text-muted-foreground">
          <L
            en={`These lines come from the test "${walkthroughTitle.en}". Each one is a step the browser takes or a check it makes.`}
            es={`Estas líneas vienen de la prueba "${walkthroughTitle.es}". Cada una es un paso que da el navegador o una revisión que hace.`}
          />{" "}
          <a
            href={repoPath("tests/e2e/specs/shop.spec.ts")}
            className="inline-flex items-center gap-1 text-brand underline underline-offset-4"
          >
            <L en="Open the whole file" es="Abrir el archivo completo" />
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </p>
      </div>
      <ol className="flex flex-col gap-px overflow-hidden rounded-xl border bg-border">
        {walkthrough.map((step, i) => (
          <li key={step.code} className="grid gap-4 bg-background p-4 lg:grid-cols-2" data-testid="walkthrough-step">
            <div className="flex min-w-0 flex-col gap-2">
              <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
                <Terminal className="size-3.5" aria-hidden="true" />
                {step.file}
              </p>
              <pre
                tabIndex={0}
                className="overflow-x-auto rounded-md border bg-muted/50 px-3 py-2 font-mono text-xs text-foreground"
              >
                <code>{step.code}</code>
              </pre>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p className="flex items-start gap-2">
                <Monitor className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <L {...step.screen} />
                </span>
              </p>
              <p className="text-muted-foreground">
                <L {...step.why} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
