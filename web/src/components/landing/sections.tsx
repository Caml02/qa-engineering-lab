import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Eye,
  FlaskConical,
  ListChecks,
  PlayCircle,
  Radar,
  ShieldCheck,
  ShoppingBag,
  Bot,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";
import { SectionHeading } from "./section-heading";

const plainSteps: { icon: typeof PlayCircle; title: Text; text: Text }[] = [
  {
    icon: ShoppingBag,
    title: { en: "A practice store", es: "Una tienda de práctica" },
    text: {
      en: "Lab Shop is a small online store made only to be tested. Nothing is sold and nothing is charged.",
      es: "Lab Shop es una tienda en línea pequeña hecha solo para probarse. No se vende ni se cobra nada.",
    },
  },
  {
    icon: Bot,
    title: { en: "Tests that act like a shopper", es: "Pruebas que actúan como un cliente" },
    text: {
      en: "Scripts open a real browser, then search, sign in, fill the cart and check out, and confirm the store did the right thing at every step.",
      es: "Unos scripts abren un navegador real, buscan, inician sesión, llenan el carrito y pagan, y confirman que la tienda hizo lo correcto en cada paso.",
    },
  },
  {
    icon: Video,
    title: { en: "Proof you can watch", es: "Pruebas que puedes ver" },
    text: {
      en: "Every run is recorded with video and each step, and the dashboard publishes the result as it came out, failures included.",
      es: "Cada corrida se graba con video y cada paso, y el dashboard publica el resultado tal como salió, incluidas las fallas.",
    },
  },
];

const glossary: { term: Text; meaning: Text }[] = [
  {
    term: { en: "End-to-end test", es: "Prueba end-to-end" },
    meaning: {
      en: "A script that uses the site the way a person would, from start to finish.",
      es: "Un script que usa el sitio como lo haría una persona, de principio a fin.",
    },
  },
  {
    term: { en: "Trace", es: "Trace" },
    meaning: {
      en: "A step-by-step record of a run: each click, what the page showed and what it loaded.",
      es: "Un registro paso a paso de una corrida: cada clic, lo que mostró la página y lo que cargó.",
    },
  },
  {
    term: { en: "Monitor", es: "Monitor" },
    meaning: {
      en: "A check that runs on a schedule against a live service and keeps its history.",
      es: "Una revisión que corre con horario contra un servicio en vivo y guarda su historial.",
    },
  },
  {
    term: { en: "CI", es: "CI" },
    meaning: {
      en: "Continuous integration: checks that run by themselves on every change to the code.",
      es: "Integración continua: revisiones que corren solas con cada cambio al código.",
    },
  },
];

const tours: { href: string; icon: typeof PlayCircle; label: Text }[] = [
  { href: "/demo/", icon: FlaskConical, label: { en: "Try the store", es: "Probar la tienda" } },
  { href: "/dashboard/runs/", icon: PlayCircle, label: { en: "Watch a recorded run", es: "Ver una corrida grabada" } },
  { href: "/dashboard/lab/", icon: ListChecks, label: { en: "See the scenarios", es: "Ver los escenarios" } },
  { href: "/dashboard/how-it-works/", icon: BookOpen, label: { en: "Read a test line by line", es: "Leer una prueba línea por línea" } },
];

/** What the lab is, in plain words, for a visitor who does not work in QA. */
export function PlainWordsSection() {
  return (
    <section aria-labelledby="plain-title" className="border-b py-20" data-testid="plain-words">
      <div className={shell}>
        <SectionHeading
          id="plain-title"
          index="01"
          eyebrow={{ en: "In plain words", es: "En palabras simples" }}
          title={{
            en: "What you are looking at",
            es: "Qué estás viendo",
          }}
          intro={{
            en: "This is a working example of how software gets tested before people use it. Three pieces fit together:",
            es: "Es un ejemplo funcionando de cómo se prueba el software antes de que la gente lo use. Son tres piezas que encajan:",
          }}
        />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-3">
          {plainSteps.map(({ icon: Icon, title, text }, i) => (
            <li key={title.en} className="flex flex-col gap-3 bg-background p-6">
              <div className="flex items-center justify-between">
                <Icon className="size-5 text-brand" aria-hidden="true" />
                <span className="font-mono text-xs text-muted-foreground" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="font-semibold">
                <L {...title} />
              </h3>
              <p className="text-sm text-muted-foreground">
                <L {...text} />
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          {tours.map(({ href, icon: Icon, label }) => (
            <Button key={href} asChild variant="outline">
              <Link href={href}>
                <Icon aria-hidden="true" />
                <L {...label} />
              </Link>
            </Button>
          ))}
        </div>
        <div className="mt-12 rounded-xl border bg-card/40 p-6">
          <h3 className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            <L en="Words you will see" es="Palabras que verás" />
          </h3>
          <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {glossary.map(({ term, meaning }) => (
              <div key={term.en} className="flex flex-col gap-1">
                <dt className="font-medium">
                  <L {...term} />
                </dt>
                <dd className="text-sm text-muted-foreground">
                  <L {...meaning} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

const pillars: { icon: typeof PlayCircle; title: Text; text: Text }[] = [
  {
    icon: PlayCircle,
    title: { en: "Playwright in action", es: "Playwright en acción" },
    text: {
      en: "Replay recorded runs with video, trace and every step, then start an approved test yourself and watch it finish.",
      es: "Repite corridas grabadas con video, trace y cada paso, y luego lanza tú una prueba aprobada y mira cómo termina.",
    },
  },
  {
    icon: Radar,
    title: { en: "Live Monitors", es: "Monitores en vivo" },
    text: {
      en: "Scheduled checks against public APIs: Pokémon TCG prices, earthquakes, gold and USD/MXN, with their history.",
      es: "Revisiones programadas contra APIs públicas: precios de cartas Pokémon, sismos, oro y USD/MXN, con su historial.",
    },
  },
  {
    icon: ShieldCheck,
    title: { en: "Evidence, not claims", es: "Evidencia, no promesas" },
    text: {
      en: "Every report, trace and artifact comes from CI and links back to the commit that produced it.",
      es: "Cada reporte, trace y artefacto sale del CI y enlaza al commit que lo produjo.",
    },
  },
  {
    icon: Eye,
    title: { en: "Honest by design", es: "Honesto por diseño" },
    text: {
      en: "No sample numbers. Until a real result exists, the dashboard shows an empty state that says when data arrives.",
      es: "Sin números de ejemplo. Hasta que exista un resultado real, el dashboard muestra un estado vacío que dice cuándo llegan los datos.",
    },
  },
];

const shell = "mx-auto max-w-6xl px-6";

/** What the lab does, as a ruled grid of four cells. */
export function PillarsSection() {
  return (
    <section aria-labelledby="inside-title" className="border-b py-20">
      <div className={shell}>
        <SectionHeading
          id="inside-title"
          index="02"
          eyebrow={{ en: "Inside the lab", es: "Dentro del laboratorio" }}
          title={{
            en: "A QA practice you can inspect",
            es: "Una práctica de QA que puedes inspeccionar",
          }}
          intro={{
            en: "Everything here runs on its own schedule or on every push, and publishes what it found.",
            es: "Todo aquí corre con su propio horario o en cada push, y publica lo que encontró.",
          }}
        />
        <ul className="mt-12 grid overflow-hidden rounded-xl border sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title.en}
              className="flex flex-col gap-3 border-b p-6 transition-colors last:border-b-0 hover:bg-muted/40 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <div className="flex items-center justify-between">
                <Icon className="size-5 text-brand" aria-hidden="true" />
                <span
                  className="font-mono text-xs text-muted-foreground"
                  aria-hidden="true"
                >
                  0{i + 1}
                </span>
              </div>
              <h3 className="font-semibold">
                <L {...title} />
              </h3>
              <p className="text-sm text-muted-foreground">
                <L {...text} />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const pipeline: { step: string; title: Text; text: Text }[] = [
  {
    step: "git push",
    title: { en: "A change lands", es: "Llega un cambio" },
    text: {
      en: "Every push to main starts the CI workflow.",
      es: "Cada push a main inicia el workflow de CI.",
    },
  },
  {
    step: "quality",
    title: { en: "Fast checks", es: "Revisiones rápidas" },
    text: {
      en: "Lint, type checking, unit tests and a production build.",
      es: "Lint, revisión de tipos, pruebas unitarias y un build de producción.",
    },
  },
  {
    step: "e2e",
    title: { en: "Browser checks", es: "Revisiones en navegador" },
    text: {
      en: "Playwright and axe on desktop and mobile, in both languages.",
      es: "Playwright y axe en escritorio y móvil, en los dos idiomas.",
    },
  },
  {
    step: "data",
    title: { en: "Evidence saved", es: "Evidencia guardada" },
    text: {
      en: "Results are checked against a schema and saved to the data branch.",
      es: "Los resultados se validan con un esquema y se guardan en la rama data.",
    },
  },
  {
    step: "dashboard",
    title: { en: "Shown as is", es: "Se muestra tal cual" },
    text: {
      en: "The dashboard reads that branch, failures included.",
      es: "El dashboard lee esa rama, incluidas las fallas.",
    },
  },
];

/** How a change travels from a push to the dashboard. */
export function PipelineSection() {
  return (
    <section aria-labelledby="pipeline-title" className="border-b py-20">
      <div className={shell}>
        <SectionHeading
          id="pipeline-title"
          index="03"
          eyebrow={{ en: "How it works", es: "Cómo funciona" }}
          title={{
            en: "From a push to public evidence",
            es: "De un push a evidencia pública",
          }}
        />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-5">
          {pipeline.map(({ step, title, text }, i) => (
            <li key={step} className="flex flex-col gap-2 bg-background p-5">
              <p className="font-mono text-xs text-muted-foreground">
                <span className="text-brand">
                  {String(i + 1).padStart(2, "0")}
                </span>{" "}
                {step}
              </p>
              <h3 className="font-semibold">
                <L {...title} />
              </h3>
              <p className="text-sm text-muted-foreground">
                <L {...text} />
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const stack = [
  "Playwright",
  "TypeScript",
  "Next.js",
  "React",
  "Tailwind CSS",
  "zod",
  "Vitest",
  "axe-core",
  "GitHub Actions",
  "Vercel",
];

/** The tools the lab is built and tested with. */
export function StackSection() {
  return (
    <section aria-labelledby="stack-title" className="border-b py-20">
      <div className={shell}>
        <SectionHeading
          id="stack-title"
          index="05"
          eyebrow={{ en: "Stack", es: "Herramientas" }}
          title={{
            en: "Built and tested with",
            es: "Construido y probado con",
          }}
        />
        <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3 lg:grid-cols-5">
          {stack.map((tool) => (
            <li
              key={tool}
              className="bg-background px-5 py-4 font-mono text-sm"
            >
              {tool}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The closing call to action. */
export function FinalCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative isolate overflow-hidden py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
      />
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 text-center">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          <L en="Everything above is live" es="Todo lo anterior está en vivo" />
        </p>
        <h2
          id="cta-title"
          className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          <L
            en="See the latest runs for yourself."
            es="Mira tú mismo las últimas corridas."
          />
        </h2>
        <Button asChild size="lg">
          <Link href="/dashboard/">
            <L en="Go to the dashboard" es="Ir al dashboard" />
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
