import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { RunItYourself } from "@/components/theater/run-it-yourself";
import { TheaterBoard } from "@/components/theater/theater-board";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("runs")!;

export const metadata: Metadata = { title: section.title.en };

export default function RunsPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="Test Theater: recorded runs of the Lab Shop suite. Pick a test to watch its video, follow its steps, read its errors and console, and open its trace."
          es="Test Theater: corridas grabadas de la suite de Lab Shop. Elige una prueba para ver su video, seguir sus pasos, leer sus errores y su consola, y abrir su trace."
        />
      }
    >
      <div className="flex flex-col gap-8">
        <RunItYourself />
        <TheaterBoard />
      </div>
    </DashboardPage>
  );
}
