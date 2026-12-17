import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { InventorySummary } from "@/components/tests/inventory-summary";
import { TestInventory } from "@/components/tests/test-inventory";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("tests")!;

export const metadata: Metadata = { title: section.title.en };

export default function TestsPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="Every test case in this project: unit, integration, end-to-end, API, accessibility, visual, responsive and manual. Each one shows what it checks, where its code is and what the last CI run said about it, and a failed one says why."
          es="Cada caso de prueba de este proyecto: unitarias, de integración, end-to-end, de API, de accesibilidad, visuales, responsive y manuales. Cada una muestra qué revisa, dónde está su código y qué dijo de ella la última corrida del CI; si falló, dice por qué."
        />
      }
    >
      <InventorySummary />
      <TestInventory />
    </DashboardPage>
  );
}
