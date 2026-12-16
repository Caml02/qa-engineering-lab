"use client";

import { Download, ExternalLink } from "lucide-react";
import type { TheaterTest } from "@qa-lab/results";
import { Badge } from "@/components/ui/badge";
import { formatDuration, outcomeLabel, outcomeVariant, runFileUrl, traceViewerUrl } from "@/lib/theater";
import { L } from "@/components/site/l";
import { useLocale } from "@/components/site/use-preferences";
import { StepList } from "./step-list";

/** Everything recorded for one test: video, trace, steps, errors, console and screenshots. */
export function TestDetail({ base, runId, test }: { base: string; runId: string; test: TheaterTest }) {
  const { locale } = useLocale();
  const file = (path: string) => runFileUrl(base, runId, path);
  return (
    <section
      aria-labelledby="test-detail-title"
      data-testid="test-detail"
      className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-4"
    >
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={outcomeVariant[test.outcome]}>
            <L {...outcomeLabel[test.outcome]} />
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {formatDuration(test.durationMs)} · {test.project}
            {test.retries > 0 ? (
              <>
                {" "}
                · <L en={`retried ${test.retries}×`} es={`reintentada ${test.retries}×`} />
              </>
            ) : null}
          </span>
        </div>
        <h2 id="test-detail-title" className="text-lg font-semibold break-words">
          {[...test.path, test.title].join(" › ")}
        </h2>
        <p className="font-mono text-xs text-muted-foreground">
          {test.file}:{test.line}
        </p>
      </header>

      {test.video ? (
        <div className="flex flex-col gap-2">
          <video
            key={test.id}
            controls
            preload="metadata"
            playsInline
            src={file(test.video)}
            className="aspect-video w-full rounded-lg border bg-black"
            aria-label={locale === "es" ? `Video de la prueba: ${test.title}` : `Video of the test: ${test.title}`}
          />
          <a
            href={file(test.video)}
            download
            className="inline-flex items-center gap-1.5 self-start text-sm text-brand underline underline-offset-4"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <L en="Download the video" es="Descargar el video" />
          </a>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          <L en="No video was recorded for this test." es="No se grabó video de esta prueba." />
        </p>
      )}

      {test.trace ? (
        <a
          href={traceViewerUrl(file(test.trace))}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 self-start rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
        >
          <ExternalLink className="size-3.5" aria-hidden="true" />
          <L en="Open the trace in Playwright Trace Viewer" es="Abrir el trace en Playwright Trace Viewer" />
        </a>
      ) : null}

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">
          <L en="Steps" es="Pasos" />
        </h3>
        <StepList steps={test.steps} />
      </div>

      {test.errors.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">
            <L en="Errors" es="Errores" />
          </h3>
          {test.errors.map((error, i) => (
            <pre key={i} className="overflow-x-auto rounded-md bg-destructive/10 p-3 text-xs whitespace-pre-wrap">
              {error}
            </pre>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">
          <L en="Console errors" es="Errores de consola" />
        </h3>
        {test.console.length > 0 ? (
          <pre
            data-testid="console-log"
            className="overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap"
          >
            {test.console.join("\n")}
          </pre>
        ) : (
          <p className="text-sm text-muted-foreground">
            <L en="The page logged no errors." es="La página no registró errores." />
          </p>
        )}
      </div>

      {test.screenshots.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">
            <L en="Screenshots" es="Capturas" />
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {test.screenshots.map((shot) => (
              <a key={shot.path} href={file(shot.path)} target="_blank" rel="noreferrer" className="block">
                {/* Images live on the data branch, outside the build, so next/image cannot optimize them. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={file(shot.path)}
                  alt={
                    locale === "es" ? `Captura al final de: ${test.title}` : `Screenshot at the end of: ${test.title}`
                  }
                  loading="lazy"
                  className="w-full rounded-lg border"
                />
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
