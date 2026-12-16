import Link from "next/link";
import { Eye, PlayCircle, Radar, ShieldCheck } from "lucide-react";
import { Hero } from "@/components/landing/hero";
import { Brand } from "@/components/dashboard/brand";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { loadRoadmap, roadmapProgress } from "@/lib/roadmap";
import { site } from "@/content/site";
import { L } from "@/components/site/l";
import { SiteControls } from "@/components/site/site-controls";

const pillars = [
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

export default function HomePage() {
  const progress = roadmapProgress(loadRoadmap());
  const phaseLabel = progress.current
    ? {
        en: `Phase ${progress.current.id} of ${progress.total - 1}: ${progress.current.title}`,
        es: `Fase ${progress.current.id} de ${progress.total - 1}: ${progress.current.es.title}`,
      }
    : { en: "Roadmap complete", es: "Hoja de ruta completa" };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Brand />
          <div className="flex items-center gap-3">
            <nav aria-label="Main" className="hidden items-center gap-5 text-sm text-muted-foreground sm:flex">
              <Link href="/dashboard/" className="hover:text-foreground">
                Dashboard
              </Link>
              <Link href="/demo/" className="hover:text-foreground">
                Lab Shop
              </Link>
              <a href={site.repoUrl} className="hover:text-foreground">
                GitHub
              </a>
            </nav>
            <SiteControls />
          </div>
        </div>
      </header>
      <main id="main">
        <Hero phaseLabel={phaseLabel} />
        <section aria-labelledby="pillars" className="mx-auto max-w-6xl px-6 pb-20">
          <h2 id="pillars" className="sr-only">
            <L en="What the lab does" es="Qué hace el laboratorio" />
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map(({ icon: Icon, title, text }) => (
              <li key={title.en}>
                <Card className="h-full transition-colors hover:border-primary/40">
                  <Icon className="size-5 text-brand" aria-hidden="true" />
                  <CardHeader>
                    <CardTitle className="text-base">
                      <L {...title} />
                    </CardTitle>
                    <CardDescription>
                      <L {...text} />
                    </CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Project roadmap" className="mx-auto max-w-3xl px-6 pb-24">
          <RoadmapCard />
        </section>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>
            <L
              en={`Built by ${site.author}. Code under MIT, docs under CC BY 4.0.`}
              es={`Hecho por ${site.author}. Código bajo MIT, documentación bajo CC BY 4.0.`}
            />
          </p>
          <a href={site.repoUrl} className="hover:text-foreground">
            <L en="Contribute on GitHub" es="Contribuye en GitHub" />
          </a>
        </div>
      </footer>
    </>
  );
}
