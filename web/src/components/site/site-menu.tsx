"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brand } from "@/components/dashboard/brand";
import { L } from "./l";
import { siteNav } from "./site-nav";
import { useLocale } from "./use-preferences";

/** The top bar's links on small screens. */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={locale === "es" ? "Abrir menú" : "Open menu"}
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="gap-6 p-4">
        <SheetTitle className="sr-only">{locale === "es" ? "Navegación" : "Navigation"}</SheetTitle>
        <SheetDescription className="sr-only">
          {locale === "es" ? "Secciones del sitio" : "Sections of the site"}
        </SheetDescription>
        <Brand />
        <nav aria-label={locale === "es" ? "Principal" : "Main"}>
          <ul className="flex flex-col gap-1">
            {siteNav.map(({ href, label, external }) => (
              <li key={href}>
                {external ? (
                  <a href={href} className="block rounded-md px-3 py-2 text-sm hover:bg-muted">
                    <L {...label} />
                  </a>
                ) : (
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm hover:bg-muted"
                  >
                    <L {...label} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
