import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { LabBoard } from "@/components/lab/lab-board";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("lab")!;

export const metadata: Metadata = { title: section.title.en };

export default function LabPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="Every Lab Shop test as a scenario: what it proves and its steps. Try it by hand, start it here and watch the recording, or run it on your machine with one command."
          es="Cada prueba de Lab Shop como escenario: qué demuestra y sus pasos. Pruébala a mano, iníciala aquí y mira la grabación, o córrela en tu computadora con un comando."
        />
      }
    >
      <LabBoard />
    </DashboardPage>
  );
}
