"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { site } from "@/content/site";
import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";

export function Hero({ phaseLabel }: { phaseLabel: Text }) {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative isolate overflow-hidden px-6 pt-28 pb-20 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[480px] w-[880px] -translate-x-1/2 rounded-full bg-gradient-to-r from-primary/30 via-info/20 to-primary/10 blur-3xl"
      />
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <motion.div {...rise(0)}>
          <Badge variant="outline" className="gap-2 bg-background/60 backdrop-blur">
            <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
            <L {...phaseLabel} />
          </Badge>
        </motion.div>
        <motion.h1 {...rise(0.05)} className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          <L en="Watch real tests run." es="Mira pruebas reales correr." />{" "}
          <span className="bg-gradient-to-r from-brand to-info bg-clip-text text-transparent">
            <L en="Read real evidence." es="Lee evidencia real." />
          </span>
        </motion.h1>
        <motion.p {...rise(0.1)} className="max-w-2xl text-lg text-pretty text-muted-foreground">
          <L
            en={site.description}
            es="Un laboratorio de QA de código abierto: pruebas end-to-end con Playwright, pruebas de API, monitores sintéticos y evidencia del CI, publicados en un dashboard público."
          />
        </motion.p>
        <motion.div {...rise(0.15)} className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/dashboard/">
              <L en="Open the dashboard" es="Abrir el dashboard" />
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={site.repoUrl}>
              <GitBranch aria-hidden="true" />
              <L en="View the source" es="Ver el código" />
            </a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
