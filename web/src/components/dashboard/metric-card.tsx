import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { L } from "@/components/site/l";
import type { ReactNode } from "react";

type MetricCardProps = {
  label: ReactNode;
  icon: LucideIcon;
  /** The measured value. Null until a stored result provides it. */
  value: string | null;
  hint: ReactNode;
};

export function MetricCard({ label, icon: Icon, value, hint }: MetricCardProps) {
  return (
    <Card className="gap-3">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-muted-foreground">{label}</CardTitle>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {value === null ? (
          <p className="text-2xl font-semibold text-muted-foreground">
            <span aria-hidden="true">—</span>
            <span className="sr-only">
              <L en="No data yet" es="Aún sin datos" />
            </span>
          </p>
        ) : (
          <p className="text-2xl font-semibold tabular-nums">{value}</p>
        )}
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}
