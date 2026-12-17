"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";
import { Terminal } from "./terminal";

export function Hero({ phaseLabel }: { phaseLabel: Text }) {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.6,
            delay,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <section className="relative isolate overflow-hidden border-b px-6 pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top_left,black_25%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 -left-24 -z-10 h-[460px] w-[760px] rounded-full bg-gradient-to-r from-primary/25 via-info/15 to-transparent blur-3xl"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col items-start gap-6">
          <motion.p
            {...rise(0)}
            className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 font-mono text-xs tracking-wide text-muted-foreground backdrop-blur"
          >
            <span
              className="size-1.5 rounded-full bg-success"
              aria-hidden="true"
            />
            <L {...phaseLabel} />
          </motion.p>
          <motion.h1
            {...rise(0.05)}
            className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
          >
            <L en="Watch real tests run." es="Mira pruebas reales correr." />{" "}
            <span className="bg-gradient-to-r from-brand to-info bg-clip-text text-transparent">
              <L en="Read real evidence." es="Lee evidencia real." />
            </span>
          </motion.h1>
          <motion.p
            {...rise(0.1)}
            className="max-w-xl text-lg text-pretty text-muted-foreground"
          >
            <L
              en="A practice online store, automated tests that use it like a real shopper, and a public dashboard where every run is recorded and shown, failures included."
              es="Una tienda en línea de práctica, pruebas automáticas que la usan como un cliente real y un dashboard público donde cada corrida queda grabada y a la vista, incluidas las fallas."
            />
          </motion.p>
          <motion.div
            {...rise(0.15)}
            className="flex flex-wrap items-center gap-3"
          >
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
        <motion.div {...rise(0.2)} className="w-full min-w-0">
          <Terminal />
        </motion.div>
      </div>
    </section>
  );
}
