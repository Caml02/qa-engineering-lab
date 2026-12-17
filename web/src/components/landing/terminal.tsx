import { L } from "@/components/site/l";
import type { Text } from "@/lib/i18n";

/**
 * A terminal-style card with the commands the lab really runs and what each one checks.
 * It shows no results on purpose: real numbers live on the dashboard, read from CI.
 */
const lines: { command: string; checks: Text[] }[] = [
  {
    command: "pnpm test:e2e",
    checks: [
      {
        en: "Lab Shop: search, cart, coupon, checkout",
        es: "Lab Shop: búsqueda, carrito, cupón, checkout",
      },
      {
        en: "responsive: 390 · 820 · 1440 px",
        es: "responsivo: 390 · 820 · 1440 px",
      },
      {
        en: "axe: en · es · light · dark",
        es: "axe: en · es · claro · oscuro",
      },
    ],
  },
  {
    command: "pnpm monitors",
    checks: [
      {
        en: "USGS · Frankfurter · XAUS · TCGdex",
        es: "USGS · Frankfurter · XAUS · TCGdex",
      },
      {
        en: "contract · freshness · latency",
        es: "contrato · frescura · latencia",
      },
    ],
  },
  {
    command: "pnpm check",
    checks: [
      {
        en: "lint · types · unit tests · build",
        es: "lint · tipos · pruebas unitarias · build",
      },
    ],
  },
];

export function Terminal() {
  return (
    <figure className="overflow-hidden rounded-xl border bg-card/80 shadow-2xl shadow-primary/5 backdrop-blur">
      <div
        className="flex items-center gap-2 border-b px-4 py-3"
        aria-hidden="true"
      >
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="ml-2 font-mono text-xs text-muted-foreground">
          qa-engineering-lab
        </span>
      </div>
      <div className="flex flex-col gap-4 overflow-x-auto p-5 font-mono text-[13px] leading-6">
        {lines.map(({ command, checks }) => (
          <div key={command}>
            <p className="whitespace-nowrap">
              <span className="text-brand" aria-hidden="true">
                ${" "}
              </span>
              <span>{command}</span>
            </p>
            <ul className="text-muted-foreground">
              {checks.map((check) => (
                <li key={check.en} className="whitespace-nowrap">
                  <span aria-hidden="true">{"  ▸ "}</span>
                  <L {...check} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <figcaption className="sr-only">
        <L
          en="Commands the lab runs and what they check"
          es="Comandos que corre el laboratorio y qué revisan"
        />
      </figcaption>
    </figure>
  );
}
