import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { PracticeBoard } from "@/components/learn/practice-board";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("practice")!;

export const metadata: Metadata = { title: section.title.en };

export default function PracticePage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="Multiple-choice practice on the six chapters of the ISTQB Certified Tester Foundation Level syllabus, each answer explained. These questions were written for this lab; they are not official ISTQB exam questions."
          es="Práctica de opción múltiple sobre los seis capítulos del temario ISTQB Certified Tester Foundation Level, con cada respuesta explicada. Estas preguntas se escribieron para este laboratorio; no son preguntas oficiales del examen ISTQB."
        />
      }
    >
      <PracticeBoard />
    </DashboardPage>
  );
}
