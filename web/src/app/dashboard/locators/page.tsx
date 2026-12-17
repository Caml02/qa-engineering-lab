import type { Metadata } from "next";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { LocatorLab } from "@/components/learn/locator-lab";
import { Quiz } from "@/components/learn/quiz";
import { L } from "@/components/site/l";
import { locatorReview } from "@/content/learn/locators/review";
import { findSection } from "@/content/navigation";

const section = findSection("locators")!;

export const metadata: Metadata = { title: section.title.en };

export default function LocatorsPage() {
  return (
    <DashboardPage
      title={<L {...section.title} />}
      description={
        <L
          en="How a test finds things on a page. Try CSS selectors, XPath and Playwright locators on a small practice page, see what they match, solve the challenges and finish with a review."
          es="Cómo una prueba encuentra cosas en una página. Prueba selectores CSS, XPath y localizadores de Playwright en una pequeña página de práctica, mira qué encuentran, resuelve los retos y termina con un repaso."
        />
      }
    >
      <div className="flex flex-col gap-10">
        <LocatorLab />
        <section aria-labelledby="locator-review" className="flex flex-col gap-4">
          <h2 id="locator-review" className="text-lg font-semibold">
            <L en="Review: 10 questions" es="Repaso: 10 preguntas" />
          </h2>
          <Quiz name="locators" questions={locatorReview} />
        </section>
      </div>
    </DashboardPage>
  );
}
