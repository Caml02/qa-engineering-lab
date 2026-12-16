import Link from "next/link";
import { Eye, PlayCircle, Radar, ShieldCheck } from "lucide-react";
import { Hero } from "@/components/landing/hero";
import { Brand } from "@/components/dashboard/brand";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { loadRoadmap, roadmapProgress } from "@/lib/roadmap";
import { site } from "@/content/site";

const pillars = [
  {
    icon: PlayCircle,
    title: "Playwright in action",
    text: "Replay recorded runs with video, trace and every step, then start an approved test yourself and watch it finish.",
  },
  {
    icon: Radar,
    title: "Live Monitors",
    text: "Scheduled checks against public APIs: Pokémon TCG prices, earthquakes, gold and USD/MXN, with their history.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence, not claims",
    text: "Every report, trace and artifact comes from CI and links back to the commit that produced it.",
  },
  {
    icon: Eye,
    title: "Honest by design",
    text: "No sample numbers. Until a real result exists, the dashboard shows an empty state that says when data arrives.",
  },
];

export default function HomePage() {
  const progress = roadmapProgress(loadRoadmap());
  const phaseLabel = progress.current
    ? `Phase ${progress.current.id} of ${progress.total - 1}: ${progress.current.title}`
    : "Roadmap complete";

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Brand />
          <nav aria-label="Main" className="flex items-center gap-5 text-sm text-muted-foreground">
            <Link href="/dashboard/" className="hover:text-foreground">
              Dashboard
            </Link>
            <a href={site.repoUrl} className="hover:text-foreground">
              GitHub
            </a>
          </nav>
        </div>
      </header>
      <main id="main">
        <Hero phaseLabel={phaseLabel} />
        <section aria-labelledby="pillars" className="mx-auto max-w-6xl px-6 pb-20">
          <h2 id="pillars" className="sr-only">
            What the lab does
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Card className="h-full transition-colors hover:border-primary/40">
                  <Icon className="size-5 text-brand" aria-hidden="true" />
                  <CardHeader>
                    <CardTitle className="text-base">{title}</CardTitle>
                    <CardDescription>{text}</CardDescription>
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
            Built by {site.author}. Code under MIT, docs under CC BY 4.0.
          </p>
          <a href={site.repoUrl} className="hover:text-foreground">
            Contribute on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
