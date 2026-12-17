"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { L } from "@/components/site/l";
import { useCiIndex } from "@/components/ci/use-ci-index";
import { countInventory, inventory } from "@/content/tests/inventory";
import { areaLabel, runsLabel, testTypes, typeLabel, type InventoryEntry, type TestType } from "@/content/tests/types";
import { repoPath } from "@/content/site";
import { caseResult, caseResultLabel, caseResultVariant, tallyResults, type CaseResult } from "@/lib/test-results";

const isType = (value: string | null): value is TestType => (testTypes as readonly string[]).includes(value ?? "");

/** Every test case with its type, file and the latest CI result, filtered by type. */
export function TestInventory() {
  const [type, setType] = useState<TestType | null>(null);
  const [onlyFailed, setOnlyFailed] = useState(false);
  const index = useCiIndex();
  const run = index.state === "ready" ? index.value.runs[0] : undefined;
  const counts = countInventory(inventory);

  // ?type=e2e from the overview's links; read after hydration so the static page stays the same.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const value = new URLSearchParams(window.location.search).get("type");
      if (isType(value)) setType(value);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const results = new Map(inventory.map((entry) => [entry.id, caseResult(entry, run)]));
  const shown = inventory.filter(
    (entry) => (!type || entry.type === type) && (!onlyFailed || results.get(entry.id)?.state === "failed"),
  );
  const tally = tallyResults(inventory, run);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
        <p className="text-sm" data-testid="inventory-status">
          {index.state === "loading" ? (
            <L en="Loading the last CI run…" es="Cargando la última corrida del CI…" />
          ) : run ? (
            <L
              en={`Last CI run: ${tally.passed} cases passed, ${tally.failed} failed, ${tally.unknown} without a result.`}
              es={`Última corrida del CI: ${tally.passed} casos pasaron, ${tally.failed} fallaron, ${tally.unknown} sin resultado.`}
            />
          ) : (
            <L
              en="CI has not published a run yet, so automated tests show no result."
              es="El CI aún no publica una corrida, así que las pruebas automáticas no muestran resultado."
            />
          )}
        </p>
        <p id="type-filter" className="text-sm font-medium">
          <L en="Filter by type" es="Filtrar por tipo" />
        </p>
        <div role="group" aria-labelledby="type-filter" className="flex flex-wrap gap-2">
          <FilterButton pressed={type === null} onClick={() => setType(null)}>
            <L en="All" es="Todas" /> ({counts.total})
          </FilterButton>
          {counts.byType.map((item) => (
            <FilterButton key={item.type} pressed={type === item.type} onClick={() => setType(item.type)}>
              <L {...typeLabel[item.type]} /> ({item.count})
            </FilterButton>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyFailed} onChange={(event) => setOnlyFailed(event.target.checked)} className="size-4 accent-brand" />
          <L en="Only what failed in the last CI run" es="Solo lo que falló en la última corrida del CI" />
        </label>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite" data-testid="inventory-shown">
        <L en={`Showing ${shown.length} of ${counts.total} test cases.`} es={`Mostrando ${shown.length} de ${counts.total} casos de prueba.`} />
      </p>
      <ul className="flex flex-col gap-2" data-testid="inventory-list">
        {shown.map((entry) => (
          <CaseRow key={entry.id} entry={entry} result={results.get(entry.id)!} />
        ))}
      </ul>
    </div>
  );
}

function FilterButton({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent aria-pressed:border-brand aria-pressed:bg-brand/10 aria-pressed:font-medium"
    >
      {children}
    </button>
  );
}

function CaseRow({ entry, result }: { entry: InventoryEntry; result: CaseResult }) {
  const manual = entry.type === "manual";
  return (
    <li id={entry.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4" data-testid={`case-${entry.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-xs text-muted-foreground">{entry.id}</span>
          <span className="font-medium">
            <L {...entry.title} />
          </span>
        </p>
        <Badge variant={caseResultVariant[result.state]} data-testid="case-result">
          <L {...caseResultLabel[result.state]} />
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline">
          <L {...typeLabel[entry.type]} />
        </Badge>
        <span>
          <L {...areaLabel[entry.area]} />
        </span>
        <span aria-hidden="true">·</span>
        <span>
          <L {...runsLabel[entry.runs]} />
        </span>
        <span aria-hidden="true">·</span>
        {manual ? (
          <Link href={`/dashboard/manual/#${entry.id}`} className="text-brand underline-offset-4 hover:underline">
            <L en="Steps and expected result" es="Pasos y resultado esperado" />
          </Link>
        ) : (
          <a href={repoPath(entry.file)} className="font-mono underline-offset-4 hover:underline">
            {entry.file}
          </a>
        )}
      </div>
      {result.state === "failed" && (
        <ul className="flex flex-col gap-1 text-sm" data-testid="case-failures">
          {result.failures.map((failure) => (
            <li key={failure.title} className="rounded-lg border border-destructive/30 bg-destructive/5 p-2">
              <span className="block">{failure.title}</span>
              <span>
                <L en="Why: " es="Por qué: " />
                <span className="font-mono text-xs">{failure.reason}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {result.state === "unknown" && (
        <p className="text-xs text-muted-foreground">
          <L {...result.why} />
        </p>
      )}
    </li>
  );
}
