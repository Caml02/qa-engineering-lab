import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentArticle } from "@/components/content/content-page";
import { getCaseStudies, slugParams } from "@/sanity/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return slugParams(await getCaseStudies());
}

async function find(slug: string) {
  return (await getCaseStudies()).find((study) => study.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = await find((await params).slug);
  return study ? { title: study.title.en, description: study.summary.en } : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const study = await find((await params).slug);
  if (!study) notFound();
  const links = [
    study.repoUrl ? { href: study.repoUrl, label: { en: "Repository", es: "Repositorio" } } : null,
    study.liveUrl ? { href: study.liveUrl, label: { en: "Live site", es: "Sitio en línea" } } : null,
  ].filter((link) => link !== null);
  return (
    <ContentArticle
      back={{ href: "/work/", label: { en: "All case studies", es: "Todos los casos" } }}
      title={study.title}
      summary={study.summary}
      publishedAt={study.publishedAt}
      tags={study.tools}
      body={study.body}
      links={links}
    />
  );
}
