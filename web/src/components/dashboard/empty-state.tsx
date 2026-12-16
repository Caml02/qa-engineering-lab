import { CircleDashed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { L } from "@/components/site/l";
import type { ReactNode } from "react";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  /** The roadmap phase that brings the data. Leave out for content that is written, not measured. */
  phase?: number;
  className?: string;
};

/**
 * Shown wherever real results do not exist yet.
 * The project never fills these spaces with sample data (see docs/adr/0003-no-fake-data.md).
 */
export function EmptyState({ icon: Icon = CircleDashed, title, description, phase, className }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-card/40 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="grid size-10 place-items-center rounded-full bg-muted">
        <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <div className="flex max-w-md flex-col gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {phase === undefined ? null : (
        <Badge variant="outline">
          <L en={`Real data arrives in phase ${phase}`} es={`Los datos reales llegan en la fase ${phase}`} />
        </Badge>
      )}
    </div>
  );
}
