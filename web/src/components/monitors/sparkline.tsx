import type { MonitorPoint } from "@qa-lab/results";
import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";

type SparklineProps = {
  points: MonitorPoint[];
  /** Read out instead of the drawing, e.g. "Value over the last 8 checks". */
  label: Text;
  format: (value: number) => string;
};

const WIDTH = 240;
const HEIGHT = 48;
const PAD = 4;

/** A small line of observed values. Failed or unreachable checks show as gaps. */
export function Sparkline({ points, label, format }: SparklineProps) {
  const values = points.map((p) => p.value).filter((v): v is number => v !== null);
  if (values.length < 2) {
    return (
      <p className="text-xs text-muted-foreground">
        <L en="The trend line appears after a few more checks." es="La línea de tendencia aparece después de unas revisiones más." />
      </p>
    );
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = (WIDTH - PAD * 2) / (points.length - 1);

  const segments: string[] = [];
  let current: string[] = [];
  points.forEach((point, i) => {
    if (point.value === null) {
      if (current.length) segments.push(current.join(" "));
      current = [];
      return;
    }
    const x = PAD + i * step;
    const y = PAD + (1 - (point.value - min) / span) * (HEIGHT - PAD * 2);
    current.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  });
  if (current.length) segments.push(current.join(" "));

  return (
    <figure className="flex flex-col gap-1">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-12 w-full text-brand" aria-hidden="true" preserveAspectRatio="none">
        {segments.map((segment, i) => (
          <polyline
            key={i}
            points={segment}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <figcaption className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span className="sr-only">
          <L en={`${label.en}: `} es={`${label.es}: `} />
        </span>
        <span>
          <L en={`Low ${format(min)}`} es={`Mín. ${format(min)}`} />
        </span>
        <span>
          <L en={`High ${format(max)}`} es={`Máx. ${format(max)}`} />
        </span>
      </figcaption>
    </figure>
  );
}
