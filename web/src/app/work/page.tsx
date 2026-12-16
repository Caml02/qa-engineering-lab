import type { Metadata } from "next";
import { ContentList } from "@/components/content/content-page";
import { getCaseStudies } from "@/sanity/content";

export const metadata: Metadata = {
  title: "Case studies",
  description: "QA projects written up: what was tested, how, and what came of it.",
};

export default async function WorkPage() {
  const caseStudies = await getCaseStudies();
  return (
    <ContentList
      title={{ en: "Case studies", es: "Casos" }}
      intro={{
        en: "QA projects written up: the problem, what was tested, how, and what came of it.",
        es: "Proyectos de QA contados: el problema, qué se probó, cómo y qué resultó.",
      }}
      items={caseStudies.map((study) => ({
        href: `/work/${study.slug}/`,
        title: study.title,
        summary: study.summary,
        publishedAt: study.publishedAt,
        tags: study.tools,
      }))}
      empty={{
        title: { en: "No case studies published yet", es: "Aún no hay casos publicados" },
        description: {
          en: "Case studies are written in the lab's CMS and appear here once they are published.",
          es: "Los casos se escriben en el CMS del laboratorio y aparecen aquí cuando se publican.",
        },
      }}
    />
  );
}
