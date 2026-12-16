"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brand } from "./brand";
import { SidebarNav } from "./sidebar-nav";
import { useLocale } from "@/components/site/use-preferences";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label={locale === "es" ? "Abrir menú" : "Open menu"}>
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="gap-6 p-4">
        <SheetTitle className="sr-only">{locale === "es" ? "Navegación" : "Navigation"}</SheetTitle>
        <SheetDescription className="sr-only">{locale === "es" ? "Secciones del dashboard de QA" : "Sections of the QA dashboard"}</SheetDescription>
        <Brand />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SidebarNav onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
