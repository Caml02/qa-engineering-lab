import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { CiActivity } from "@/components/ci/ci-activity";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("activity")!;

export const metadata: Metadata = { title: section.title.en };

export default function ActivityPage() {
  return (
    <DashboardPage title={<L {...section.title} />} description={<L {...section.description} />}>
      <CiActivity />
    </DashboardPage>
  );
}
