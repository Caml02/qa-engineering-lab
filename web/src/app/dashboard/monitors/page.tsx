import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { MonitorsBoard } from "@/components/monitors/monitors-board";
import { findSection } from "@/content/navigation";

const section = findSection("monitors")!;

export const metadata: Metadata = { title: section.title };

export default function MonitorsPage() {
  return (
    <DashboardPage
      title={section.title}
      description="Scheduled checks against free public APIs. Each check records the HTTP status, the response time and contract assertions, and keeps the value it read."
    >
      <MonitorsBoard />
    </DashboardPage>
  );
}
