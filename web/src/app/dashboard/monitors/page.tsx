import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { MonitorsBoard } from "@/components/monitors/monitors-board";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("monitors")!;

export const metadata: Metadata = { title: section.title.en };

export default function MonitorsPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="Scheduled checks against free public APIs. Each check records the HTTP status, the response time and contract assertions, and keeps the value it read."
          es="Revisiones programadas contra APIs públicas gratuitas. Cada revisión guarda el estado HTTP, el tiempo de respuesta y las aserciones del contrato, y conserva el valor que leyó."
        />
      }
    >
      <MonitorsBoard />
    </DashboardPage>
  );
}
