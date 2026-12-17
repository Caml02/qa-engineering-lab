import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { L } from "@/components/site/l";
import { countInventory, inventory } from "@/content/tests/inventory";
import { typeHelp, typeLabel } from "@/content/tests/types";

/** How many test cases this app has: total, automated, manual and per type, from the inventory. */
export function InventorySummary() {
  const counts = countInventory(inventory);
  const widest = Math.max(...counts.byType.map((item) => item.count));
  return (
    <section aria-labelledby="inventory-summary" className="flex flex-col gap-5 rounded-xl border bg-card p-5" data-testid="inventory-summary">
      <div className="flex flex-col gap-1">
        <h2 id="inventory-summary" className="font-medium">
          <L en="Tests in this app" es="Pruebas en esta app" />
        </h2>
        <p className="text-sm text-muted-foreground">
          <L
            en="Every test case written for this site, from the test inventory. A unit test keeps this list in line with the test files, so it cannot drift."
            es="Cada caso de prueba escrito para este sitio, tomado del inventario. Una prueba unitaria mantiene esta lista igual a los archivos de prueba, así que no se desfasa."
          />
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        {[
          { id: "total", label: { en: "Test cases", es: "Casos de prueba" }, value: counts.total },
          { id: "automated", label: { en: "Automated", es: "Automáticas" }, value: counts.automated },
          { id: "manual", label: { en: "Manual", es: "Manuales" }, value: counts.manual },
        ].map((item) => (
          <div key={item.id} className="flex flex-col gap-1 rounded-lg border bg-background/60 p-3" data-testid={`count-${item.id}`}>
            <dt className="text-xs text-muted-foreground">
              <L {...item.label} />
            </dt>
            <dd className="text-2xl font-semibold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">
          <L en="By type" es="Por tipo" />
        </h3>
        <ul className="flex flex-col gap-2">
          {counts.byType.map(({ type, count }) => (
            <li key={type} className="grid grid-cols-[minmax(7rem,9rem)_2.5rem_1fr] items-center gap-3 text-sm" data-testid={`type-${type}`}>
              <Link href={`/dashboard/tests/?type=${type}`} className="font-medium underline-offset-4 hover:underline">
                <L {...typeLabel[type]} />
              </Link>
              <span className="text-right tabular-nums">{count}</span>
              <span className="flex flex-col gap-1">
                <span className="h-2 rounded-full bg-muted" aria-hidden="true">
                  <span className="block h-2 rounded-full bg-brand" style={{ width: `${(count / widest) * 100}%` }} />
                </span>
                <span className="text-xs text-muted-foreground">
                  <L {...typeHelp[type]} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <Link href="/dashboard/tests/" className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline">
          <L en="See every test and its last result" es="Ver cada prueba y su último resultado" />
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link href="/dashboard/manual/" className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline">
          <L en="Run the manual tests" es="Hacer las pruebas manuales" />
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
