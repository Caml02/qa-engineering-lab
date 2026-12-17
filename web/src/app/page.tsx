import { Hero } from "@/components/landing/hero";
import { RoadmapCard } from "@/components/dashboard/roadmap-card";
import { loadRoadmap, roadmapProgress } from "@/lib/roadmap";
import {
  FinalCta,
  PillarsSection,
  PipelineSection,
  PlainWordsSection,
  StackSection,
} from "@/components/landing/sections";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";
import { CaseStudiesSection } from "@/components/landing/case-studies-section";
import { getCaseStudies } from "@/lib/content/case-studies";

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
      <SiteHeader floating />
      <main id="main">
        <Hero phaseLabel={phaseLabel} />
        <PlainWordsSection />
        <PillarsSection />
        <PipelineSection />
        <CaseStudiesSection studies={getCaseStudies()} />
        <StackSection />
        <section
          aria-label="Project roadmap"
          className="mx-auto max-w-3xl px-6 pt-20"
        >
          <RoadmapCard />
        </section>
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
