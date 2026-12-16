import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { TestCatalog } from "@/components/theater/test-catalog";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("test-cases")!;

export const metadata: Metadata = { title: section.title.en };

export default function TestCasesPage() {
  return (
    <DashboardPage title={<L {...section.title} />} description={<L {...section.description} />}>
      <TestCatalog />
    </DashboardPage>
  );
}
