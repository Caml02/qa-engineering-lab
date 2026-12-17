import Link from "next/link";
import { ArrowRight, FlaskConical, ListChecks, PlayCircle } from "lucide-react";
import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";

const stops: { href: string; icon: typeof PlayCircle; title: Text; text: Text }[] = [
  {
    href: "/dashboard/lab/",
    icon: ListChecks,
    title: { en: "Scenarios", es: "Escenarios" },
    text: {
      en: "What each test checks in Lab Shop, step by step.",
      es: "Qué revisa cada prueba en Lab Shop, paso a paso.",
    },
  },
  {
    href: "/dashboard/runs/",
    icon: PlayCircle,
    title: { en: "Test runs", es: "Corridas" },
    text: {
      en: "Watch a recorded run: the browser video and every step it took.",
      es: "Mira una corrida grabada: el video del navegador y cada paso que dio.",
    },
  },
  {
    href: "/demo/",
    icon: FlaskConical,
    title: { en: "Lab Shop", es: "Lab Shop" },
    text: {
      en: "The practice store the tests use. Try it yourself.",
      es: "La tienda de práctica que usan las pruebas. Pruébala tú.",
    },
  },
];

/** A short guide for a first-time visitor: where to look first and why. */
export function StartHere() {
  return (
    <section
      aria-labelledby="start-here"
      className="flex flex-col gap-4 rounded-xl border border-brand/30 bg-brand/5 p-5"
      data-testid="start-here"
    >
      <div className="flex flex-col gap-1">
        <h2 id="start-here" className="font-medium">
          <L en="New here? Start with these three" es="¿Primera vez aquí? Empieza por estos tres" />
        </h2>
        <p className="text-sm text-muted-foreground">
          <L
            en="Automated tests use a practice store the way a shopper would, and this dashboard shows what they found."
            es="Unas pruebas automáticas usan una tienda de práctica como lo haría un cliente, y este dashboard muestra lo que encontraron."
          />
        </p>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {stops.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex h-full flex-col gap-1 rounded-lg border bg-background/60 p-4 transition-colors hover:bg-accent"
            >
              <span className="flex items-center gap-2 font-medium">
                <Icon className="size-4 text-brand" aria-hidden="true" />
                <L {...title} />
                <ArrowRight
                  className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="text-sm text-muted-foreground">
                <L {...text} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
