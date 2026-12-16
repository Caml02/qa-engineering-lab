import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { EmptyState } from "@/components/dashboard/empty-state";
import { builtSections, findSection, sections } from "@/content/navigation";
import { L } from "@/components/site/l";

// Static export: only the sections listed in navigation exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return sections
    .filter((section) => section.slug && !builtSections.has(section.slug))
    .map((section) => ({ section: section.slug }));
}

export async function generateMetadata({ params }: PageProps<"/dashboard/[section]">): Promise<Metadata> {
  const { section } = await params;
  return { title: findSection(section)?.title.en ?? "Not found" };
}

export default async function SectionPage({ params }: PageProps<"/dashboard/[section]">) {
  const { section: slug } = await params;
  const section = findSection(slug);
  if (!section || !section.slug || builtSections.has(section.slug)) notFound();

  return (
    <DashboardPage title={<L {...section.title} />} description={<L {...section.description} />}>
      <EmptyState
        icon={section.icon}
        title={<L en="No results yet" es="Aún no hay resultados" />}
        description={
          <L
            en="This page stays empty until a real result exists. It will never show sample numbers."
            es="Esta página se queda vacía hasta que exista un resultado real. Nunca mostrará números de ejemplo."
          />
        }
        phase={section.phase}
      />
    </DashboardPage>
  );
}
