import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { CiReports } from "@/components/ci/ci-reports";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("reports")!;

export const metadata: Metadata = { title: section.title.en };

export default function ReportsPage() {
  return (
    <DashboardPage title={<L {...section.title} />} description={<L {...section.description} />}>
      <CiReports />
    </DashboardPage>
  );
}
