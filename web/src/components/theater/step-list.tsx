import { CircleCheck, CircleX } from "lucide-react";
import type { TheaterStep } from "@qa-lab/results";
import { formatDuration } from "@/lib/theater";
import { L } from "@/components/site/l";

/** The test.step blocks of a test, nested as they ran, with how long each took. */
export function StepList({ steps, nested = false }: { steps: TheaterStep[]; nested?: boolean }) {
  if (steps.length === 0) {
    return nested ? null : (
      <p className="text-sm text-muted-foreground">
        <L en="This test has no named steps." es="Esta prueba no tiene pasos con nombre." />
      </p>
    );
  }
  return (
    <ol className={nested ? "mt-1 ml-5 flex flex-col gap-1 border-l pl-3" : "flex flex-col gap-1.5"}>
      {steps.map((step, i) => (
        <li key={`${i}-${step.title}`} className="text-sm">
          <div className="flex items-start gap-2">
            {step.passed ? (
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <CircleX className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            )}
            <span className="sr-only">
              {step.passed ? <L en="Passed: " es="Pasó: " /> : <L en="Failed: " es="Falló: " />}
            </span>
            <span className="min-w-0 flex-1 break-words">{step.title}</span>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{formatDuration(step.durationMs)}</span>
          </div>
          {step.error ? (
            <pre className="mt-1 ml-6 overflow-x-auto rounded-md bg-destructive/10 p-2 text-xs whitespace-pre-wrap text-foreground">
              {step.error}
            </pre>
          ) : null}
          <StepList steps={step.steps} nested />
        </li>
      ))}
    </ol>
  );
}
