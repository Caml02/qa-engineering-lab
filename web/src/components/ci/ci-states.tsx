import type { LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { L } from "@/components/site/l";

export function CiLoading({ label }: { label: { en: string; es: string } }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">
        <L {...label} />
      </span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl border bg-card/60" aria-hidden="true" />
      ))}
    </div>
  );
}

/** Before the first CI run on main is published, or when the data branch cannot be read. */
export function CiEmpty({ icon }: { icon: LucideIcon }) {
  return (
    <EmptyState
      icon={icon}
      phase={4}
      title={<L en="No results yet" es="Aún no hay resultados" />}
      description={
        <L
          en="CI publishes its results here after each push to main. Nothing is shown until a real run exists."
          es="El CI publica aquí sus resultados después de cada push a main. No se muestra nada hasta que exista una corrida real."
        />
      }
    />
  );
}
