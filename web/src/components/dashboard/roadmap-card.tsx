import { CheckCircle2, Circle, LoaderCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { loadRoadmap, roadmapProgress, type PhaseStatus } from "@/lib/roadmap";
import { cn } from "@/lib/utils";
import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";

const statusIcon: Record<PhaseStatus, typeof Circle> = {
  done: CheckCircle2,
  in_progress: LoaderCircle,
  planned: Circle,
};

const statusLabel: Record<PhaseStatus, Text> = {
  done: { en: "Done", es: "Terminada" },
  in_progress: { en: "In progress", es: "En curso" },
  planned: { en: "Planned", es: "Planeada" },
};

export function RoadmapCard({ limit }: { limit?: number }) {
  const roadmap = loadRoadmap();
  const progress = roadmapProgress(roadmap);
  const phases = limit ? roadmap.phases.slice(0, limit) : roadmap.phases;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <L en="Roadmap" es="Hoja de ruta" />
        </CardTitle>
        <CardDescription>
          <L
            en={`${progress.done} of ${progress.total} phases done${progress.current ? `, working on phase ${progress.current.id}: ${progress.current.title}` : ""}.`}
            es={`${progress.done} de ${progress.total} fases terminadas${progress.current ? `, trabajando en la fase ${progress.current.id}: ${progress.current.es.title}` : ""}.`}
          />
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div
          role="progressbar"
          aria-labelledby="roadmap-progress-label"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <span id="roadmap-progress-label" className="sr-only">
            <L en="Roadmap progress" es="Avance de la hoja de ruta" />
          </span>
          <div className="h-full rounded-full bg-gradient-to-r from-primary to-info" style={{ width: `${progress.percent}%` }} />
        </div>
        <ol className="flex flex-col gap-3">
          {phases.map((phase) => {
            const Icon = statusIcon[phase.status];
            return (
              <li key={phase.id} className="flex gap-3">
                <Icon
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    phase.status === "done" && "text-success",
                    phase.status === "in_progress" && "text-warning",
                    phase.status === "planned" && "text-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-medium">
                    {phase.id}. <L en={phase.title} es={phase.es.title} />{" "}
                    <span className="sr-only">
                      (<L {...statusLabel[phase.status]} />)
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <L en={phase.summary} es={phase.es.summary} />
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-muted-foreground">
          <L en={`Updated ${roadmap.updated}`} es={`Actualizada el ${roadmap.updated}`} />
        </p>
      </CardContent>
    </Card>
  );
}
