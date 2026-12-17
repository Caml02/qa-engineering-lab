import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";

/** The numbered, monospaced label and title that open each landing page section. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  intro,
  id,
}: {
  index: string;
  eyebrow: Text;
  title: Text;
  intro?: Text;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
        <span className="text-brand">{index}</span> / <L {...eyebrow} />
      </p>
      <h2
        id={id}
        className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
      >
        <L {...title} />
      </h2>
      {intro ? (
        <p className="max-w-2xl text-pretty text-muted-foreground">
          <L {...intro} />
        </p>
      ) : null}
    </div>
  );
}
