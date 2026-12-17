import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { LocatorLab } from "@/components/learn/locator-lab";
import { Quiz } from "@/components/learn/quiz";
import { L } from "@/components/site/l";
import { locatorReview, locatorReviewBlocks } from "@/content/learn/locators/review";
import { findSection } from "@/content/navigation";

const section = findSection("locators")!;

export const metadata: Metadata = { title: section.title.en };

export default function LocatorsPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="How a test finds things on a page. Try CSS selectors, XPath and Playwright locators on a small practice page, see what they match, solve the challenges and finish with a 30-question review."
          es="Cómo una prueba encuentra cosas en una página. Prueba selectores CSS, XPath y localizadores de Playwright en una pequeña página de práctica, mira qué encuentran, resuelve los retos y termina con un repaso de 30 preguntas."
        />
      }
    >
      <div className="flex flex-col gap-10">
        <LocatorLab />
        <section aria-labelledby="locator-review" className="flex flex-col gap-4">
          <h2 id="locator-review" className="text-lg font-semibold">
            <L
              en={`Review: ${locatorReview.length} questions in ${locatorReviewBlocks.length} blocks`}
              es={`Repaso: ${locatorReview.length} preguntas en ${locatorReviewBlocks.length} bloques`}
            />
          </h2>
          <p className="text-sm text-muted-foreground">
            <L
              en="Each answer says why. Several questions have a matching challenge above, so you can try the selector on the practice page."
              es="Cada respuesta dice por qué. Varias preguntas tienen un reto equivalente arriba, para que pruebes el selector en la página de práctica."
            />
          </p>
          {locatorReviewBlocks.map((block) => (
            <section key={block.id} aria-labelledby={`review-${block.id}`} className="flex flex-col gap-3">
              <h3 id={`review-${block.id}`} className="font-medium">
                <L {...block.title} />
              </h3>
              <Quiz name={block.id} questions={block.questions} />
            </section>
          ))}
        </section>
      </div>
    </DashboardPage>
  );
}
