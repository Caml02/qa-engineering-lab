import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentArticle } from "@/components/content/content-page";
import { getCaseStudies } from "@/lib/content/case-studies";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getCaseStudies().map((study) => ({ slug: study.slug }));
}

function find(slug: string) {
  return getCaseStudies().find((study) => study.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = find((await params).slug);
  return study ? { title: study.title.en, description: study.summary.en } : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const study = find((await params).slug);
  if (!study) notFound();
  const links = [
    study.repoUrl ? { href: study.repoUrl, label: { en: "Repository", es: "Repositorio" } } : null,
    study.liveUrl ? { href: study.liveUrl, label: { en: "Live site", es: "Sitio en línea" } } : null,
  ].filter((link) => link !== null);
  return (
    <ContentArticle
      back={{ href: "/#case-studies", label: { en: "Back to the case studies", es: "Volver a los casos de estudio" } }}
      title={study.title}
      summary={study.summary}
      publishedAt={study.publishedAt}
      tags={study.tools}
      body={study.body}
      links={links}
    />
  );
}
