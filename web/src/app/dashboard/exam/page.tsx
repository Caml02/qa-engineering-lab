import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { ExamBoard } from "@/components/learn/exam-board";
import { findSection } from "@/content/navigation";
import { L } from "@/components/site/l";

const section = findSection("exam")!;

export const metadata: Metadata = { title: section.title.en };

export default function ExamPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="A graded exam to see how much QA you know: questions from the six chapters of the ISTQB Foundation Level syllabus, a score per chapter and what to review. The questions were written for this lab; they are not official ISTQB exam questions."
          es="Un examen con calificación para ver cuánto sabes de QA: preguntas de los seis capítulos del temario ISTQB Foundation Level, puntaje por capítulo y qué repasar. Las preguntas se escribieron para este laboratorio; no son preguntas oficiales del examen ISTQB."
        />
      }
    >
      <ExamBoard />
    </DashboardPage>
  );
}
