import Link from "next/link";
import {
  ExternalLink,
  FlaskConical,
  MousePointerClick,
  PlayCircle,
  Terminal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { scenarioGroups, scenarios } from "@/content/scenarios";
import { visitorTests } from "@/lib/runner";
import { L } from "@/components/site/l";

export function LabBoard() {
  return (
    <div className="flex flex-col gap-10">
      <section
        aria-labelledby="lab-ways"
        className="grid gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-3"
      >
        <h2 id="lab-ways" className="sr-only">
          <L
            en="Three ways to run a test"
            es="Tres formas de correr una prueba"
          />
        </h2>
        <Way
          icon={MousePointerClick}
          title={{ en: "By hand", es: "A mano" }}
          text={{
            en: "Open Lab Shop and do what the test does. The demo account is on the sign-in page.",
            es: "Abre Lab Shop y haz lo que hace la prueba. La cuenta de demostración está en el inicio de sesión.",
          }}
        >
          <Button asChild variant="outline" size="sm">
            <Link href="/demo/">
              <FlaskConical aria-hidden="true" />
              <L en="Open Lab Shop" es="Abrir Lab Shop" />
            </Link>
          </Button>
        </Way>
        <Way
          icon={PlayCircle}
          title={{ en: "On the site", es: "En el sitio" }}
          text={{
            en: "Start a test after a quick human check. GitHub Actions records it and the video shows up in Test runs.",
            es: "Inicia una prueba tras una verificación rápida. GitHub Actions la graba y el video aparece en Corridas.",
          }}
        >
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/runs/#run-it-yourself">
              <L en="Go to Run it yourself" es="Ir a Pruébalo tú" />
            </Link>
          </Button>
        </Way>
        <Way
          icon={Terminal}
          title={{ en: "On your machine", es: "En tu computadora" }}
          text={{
            en: "Clone the repository, install, and run any scenario in a visible browser with its video and trace.",
            es: "Clona el repositorio, instala y corre cualquier escenario en un navegador visible, con su video y trace.",
          }}
        >
          <pre tabIndex={0} className="overflow-x-auto rounded-md border bg-muted/50 px-3 py-2 font-mono text-xs">
            <code>{"pnpm install\npnpm lab:run"}</code>
          </pre>
        </Way>
      </section>

      {scenarioGroups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`lab-${group.id}`}
          className="flex flex-col gap-4"
        >
          <h2
            id={`lab-${group.id}`}
            className="font-mono text-xs tracking-widest text-muted-foreground uppercase"
          >
            <L {...group.title} />
          </h2>
          <ul className="grid gap-4 lg:grid-cols-2">
            {scenarios
              .filter((scenario) => scenario.group === group.id)
              .map((scenario) => {
                const test = visitorTests.find((t) => t.id === scenario.id)!;
                return (
                  <li
                    key={scenario.id}
                    data-testid={`scenario-${scenario.id}`}
                    className="flex flex-col gap-4 rounded-xl border bg-card p-5"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-semibold">
                          <L {...test.label} />
                        </h3>
                        <Badge variant="outline" className="shrink-0 font-mono">
                          {scenario.id}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <L {...scenario.checks} />
                      </p>
                    </div>
                    <ol className="flex flex-col gap-1.5 text-sm">
                      {scenario.steps.map((step, i) => (
                        <li key={step.en} className="flex gap-3">
                          <span
                            className="font-mono text-xs leading-5 text-brand"
                            aria-hidden="true"
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <L {...step} />
                        </li>
                      ))}
                    </ol>
                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-4">
                      <Button asChild size="sm">
                        <Link
                          href={`/dashboard/runs/?test=${scenario.id}#run-it-yourself`}
                        >
                          <PlayCircle aria-hidden="true" />
                          <L en="Run on the site" es="Correr en el sitio" />
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href={scenario.tryPath}>
                          <ExternalLink aria-hidden="true" />
                          <L en="Try it by hand" es="Probar a mano" />
                        </Link>
                      </Button>
                      <code className="ml-auto rounded-md border bg-muted/50 px-2 py-1 font-mono text-xs">
                        pnpm lab:run {scenario.id}
                      </code>
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Way({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: typeof Terminal;
  title: { en: string; es: string };
  text: { en: string; es: string };
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 bg-background p-5">
      <h3 className="flex items-center gap-2 font-medium">
        <Icon className="size-4 text-brand" aria-hidden="true" />
        <L {...title} />
      </h3>
      <p className="text-sm text-muted-foreground">
        <L {...text} />
      </p>
      <div className="mt-auto">{children}</div>
    </div>
  );
}
