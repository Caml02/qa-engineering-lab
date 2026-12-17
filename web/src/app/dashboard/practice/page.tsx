import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { PracticeBoard } from "@/components/learn/practice-board";
import { findSection } from "@/content/navigation";
import Link from "next/link";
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
      <p className="mb-6 text-sm text-muted-foreground">
        <L en="Ready to measure yourself? " es="¿Listo para medirte? " />
        <Link href="/dashboard/exam/" className="text-foreground underline underline-offset-4">
          <L en="Take the QA level check" es="Haz el examen de nivel de QA" />
        </Link>
        <L en=". To practise finding elements with CSS, XPath and Playwright, try the " es=". Para practicar cómo encontrar elementos con CSS, XPath y Playwright, entra a la " />
        <Link href="/dashboard/locators/" className="text-foreground underline underline-offset-4">
          <L en="locator practice" es="práctica de localizadores" />
        </Link>
        .
      </p>
      <PracticeBoard />
    </DashboardPage>
  );
}
