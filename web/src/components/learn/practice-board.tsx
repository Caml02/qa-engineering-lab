"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { L } from "@/components/site/l";
import { chapters, practiceQuestions } from "@/content/learn/practice";
import { Quiz } from "./quiz";

/** ISTQB Foundation Level practice: pick a chapter, or all of them, and answer. */
export function PracticeBoard() {
  const [chapter, setChapter] = useState<number | null>(null);

  // The level check links here as #chapter-N to open that chapter.
  useEffect(() => {
    const fromHash = () => {
      const id = Number(/^#chapter-(\d)$/.exec(window.location.hash)?.[1]);
      if (chapters.some((c) => c.id === id)) setChapter(id);
    };
    const frame = window.requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);
  const questions = chapter === null ? practiceQuestions : practiceQuestions.filter((q) => q.chapter === chapter);

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-labelledby="chapter-label" className="flex flex-col gap-2">
        <p id="chapter-label" className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          <L en="Syllabus chapter" es="Capítulo del temario" />
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={chapter === null ? "default" : "outline"}
            aria-pressed={chapter === null}
            onClick={() => setChapter(null)}
          >
            <L en={`All (${practiceQuestions.length})`} es={`Todos (${practiceQuestions.length})`} />
          </Button>
          {chapters.map((c) => (
            <Button
              key={c.id}
              type="button"
              size="sm"
              variant={chapter === c.id ? "default" : "outline"}
              aria-pressed={chapter === c.id}
              onClick={() => setChapter(c.id)}
            >
              {c.id}. <L {...c.title} />
            </Button>
          ))}
        </div>
      </div>
      <Quiz key={chapter ?? "all"} name="practice" questions={questions} />
    </div>
  );
}
