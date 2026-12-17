import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { ManualBoard } from "@/components/tests/manual-board";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("manual")!;

export const metadata: Metadata = { title: section.title.en };

export default function ManualPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="Test cases a person runs by hand: what has to be true first, the steps, and the result to expect. Mark each one as passed, failed or blocked as you go. Each case also lists the automated tests that check the same thing."
          es="Casos de prueba que una persona hace a mano: qué debe cumplirse antes, los pasos y el resultado esperado. Marca cada uno como pasó, falló o bloqueado conforme avanzas. Cada caso también indica las pruebas automáticas que revisan lo mismo."
        />
      }
    >
      <ManualBoard />
    </DashboardPage>
  );
}
