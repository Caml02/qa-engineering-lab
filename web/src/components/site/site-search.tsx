"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { Dialog } from "radix-ui";
import { ArrowUpRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { searchEntries, type SearchEntry } from "@/lib/search";
import { cn } from "@/lib/utils";
import { useLocale } from "./use-preferences";

const copy = {
  open: { en: "Search", es: "Buscar" },
  label: { en: "Search the lab", es: "Buscar en el laboratorio" },
  description: { en: "Pages, demo screens and documentation.", es: "Páginas, pantallas de la demo y documentación." },
  placeholder: { en: "Search pages and docs…", es: "Buscar páginas y documentos…" },
  empty: { en: "Nothing matches that search.", es: "Nada coincide con esa búsqueda." },
  results: { en: "results", es: "resultados" },
  hint: { en: "↑ ↓ to move, Enter to open, Esc to close", es: "↑ ↓ para moverte, Enter para abrir, Esc para cerrar" },
} as const;

/** Site-wide search: a button in the bar opens it, and so do Ctrl+K, ⌘K and "/". */
export function SiteSearch() {
  const { locale } = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const results = useMemo(() => searchEntries(query, locale), [query, locale]);
  const t = (key: keyof typeof copy) => copy[key][locale];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable=true]");
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (entry: SearchEntry) => {
    setOpen(false);
    if (entry.external) window.location.assign(entry.href);
    else router.push(entry.href);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
          setActive(0);
        }
      }}
    >
      <Dialog.Trigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-muted-foreground" data-testid="search-open">
          <Search aria-hidden="true" />
          {/* The visible word is the button's name; phones show only the icon, so they get the longer label. */}
          <span className="hidden md:inline">{t("open")}</span>
          <span className="sr-only md:hidden">{t("label")}</span>
          <kbd aria-hidden="true" className="hidden rounded border px-1 font-mono text-[10px] md:inline">
            Ctrl K
          </kbd>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed top-[12vh] left-1/2 z-50 flex max-h-[70vh] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl">
          <Dialog.Title className="sr-only">{t("label")}</Dialog.Title>
          <Dialog.Description className="sr-only">{t("description")}</Dialog.Description>
          <div className="flex items-center gap-2 border-b px-3">
            <Search className="size-4 text-muted-foreground" aria-hidden="true" />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-label={t("label")}
              aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
              placeholder={t("placeholder")}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setActive((i) => Math.min(i + 1, results.length - 1));
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setActive((i) => Math.max(i - 1, 0));
                } else if (event.key === "Enter" && results[active]) {
                  event.preventDefault();
                  go(results[active]);
                }
              }}
              className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {results.length} {t("results")}
          </p>
          {results.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">{t("empty")}</p>
          ) : (
            <ul id={listId} role="listbox" aria-label={t("label")} className="flex-1 overflow-y-auto p-2">
              {results.map((entry, i) => (
                <li
                  key={entry.id}
                  id={`${listId}-${entry.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(entry)}
                  className={cn("flex cursor-pointer items-start gap-3 rounded-md px-3 py-2", i === active && "bg-accent")}
                >
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center gap-1 text-sm font-medium">
                      {entry.title[locale]}
                      {entry.external ? <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" /> : null}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{entry.description[locale]}</span>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{entry.group[locale]}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="hidden border-t px-3 py-2 text-xs text-muted-foreground sm:block">{t("hint")}</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

