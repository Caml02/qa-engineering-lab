import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { L } from "@/components/site/l";
import { LocalizedText } from "@/components/content/localized";
import { SectionHeading } from "./section-heading";
import type { CaseStudy } from "@/lib/content/schemas";

/** The case studies, as a section of the landing page. Each card opens the full write-up. */
export function CaseStudiesSection({ studies }: { studies: CaseStudy[] }) {
  if (!studies.length) return null;
  return (
    <section
      id="case-studies"
      aria-labelledby="case-studies-title"
      className="scroll-mt-24 border-b py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          id="case-studies-title"
          index="04"
          eyebrow={{ en: "Work", es: "Trabajo" }}
          title={{ en: "Case studies", es: "Casos de estudio" }}
          intro={{
            en: "What I built, how I tested it and the decisions behind it.",
            es: "Qué construí, cómo lo probé y las decisiones detrás.",
          }}
        />
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {studies.map((study) => (
            <li key={study.slug}>
              <Card className="relative h-full transition-colors hover:border-primary/40">
                <CardHeader>
                  <CardTitle className="text-lg">
                    <Link
                      href={`/work/${study.slug}/`}
                      className="after:absolute after:inset-0"
                    >
                      <LocalizedText value={study.title} />
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    <LocalizedText value={study.summary} />
                  </CardDescription>
                </CardHeader>
                <ul className="flex flex-wrap gap-2 px-6">
                  {study.tools.map((tool) => (
                    <li key={tool}>
                      <Badge variant="outline" className="font-mono">
                        {tool}
                      </Badge>
                    </li>
                  ))}
                </ul>
                <p
                  className="flex items-center gap-1 px-6 pb-6 text-sm font-medium text-foreground"
                  aria-hidden="true"
                >
                  <L en="Read the case study" es="Leer el caso" />
                  <ArrowRight className="size-4" />
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
