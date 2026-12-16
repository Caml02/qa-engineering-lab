import { CheckCircle2, Circle, LoaderCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { loadRoadmap, roadmapProgress, type PhaseStatus } from "@/lib/roadmap";
import { cn } from "@/lib/utils";

const statusIcon: Record<PhaseStatus, typeof Circle> = {
  done: CheckCircle2,
  in_progress: LoaderCircle,
  planned: Circle,
};

const statusLabel: Record<PhaseStatus, string> = {
  done: "Done",
  in_progress: "In progress",
  planned: "Planned",
};

export function RoadmapCard({ limit }: { limit?: number }) {
  const roadmap = loadRoadmap();
  const progress = roadmapProgress(roadmap);
  const phases = limit ? roadmap.phases.slice(0, limit) : roadmap.phases;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Roadmap</CardTitle>
        <CardDescription>
          {progress.done} of {progress.total} phases done
          {progress.current ? `, working on phase ${progress.current.id}: ${progress.current.title}` : ""}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div
          role="progressbar"
          aria-label="Roadmap progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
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
                    {phase.id}. {phase.title} <span className="sr-only">({statusLabel[phase.status]})</span>
                  </p>
                  <p className="text-sm text-muted-foreground">{phase.summary}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-muted-foreground">Updated {roadmap.updated}</p>
      </CardContent>
    </Card>
  );
}
