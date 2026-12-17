import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { Quiz } from "@/components/learn/quiz";
import { Walkthrough } from "@/components/learn/walkthrough";
import { findSection } from "@/content/navigation";
import { walkthroughQuiz } from "@/content/learn/sign-in-walkthrough";
import { L } from "@/components/site/l";

const section = findSection("how-it-works")!;

export const metadata: Metadata = { title: section.title.en };

export default function HowItWorksPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="An automated test is a short script that tells a browser what to do and what to check. Here is the lab's sign-in test, line by line, next to what each line does on screen."
          es="Una prueba automatizada es un script corto que le dice a un navegador qué hacer y qué revisar. Aquí está la prueba de inicio de sesión del laboratorio, línea por línea, junto a lo que hace cada línea en pantalla."
        />
      }
    >
      <div className="flex flex-col gap-10">
        <Walkthrough />
        <section aria-labelledby="walkthrough-quiz" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="walkthrough-quiz" className="text-lg font-semibold">
              <L en="Check what you learned" es="Revisa lo que aprendiste" />
            </h2>
            <p className="text-sm text-muted-foreground">
              <L
                en="Four quick questions about the test above. Nothing is saved."
                es="Cuatro preguntas rápidas sobre la prueba de arriba. No se guarda nada."
              />
            </p>
          </div>
          <Quiz name="walkthrough" questions={walkthroughQuiz} />
        </section>
      </div>
    </DashboardPage>
  );
}
