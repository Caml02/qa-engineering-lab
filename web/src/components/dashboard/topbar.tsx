import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { loadRoadmap, roadmapProgress } from "@/lib/roadmap";
import { MobileNav } from "./mobile-nav";
import { L } from "@/components/site/l";
import { SiteControls } from "@/components/site/site-controls";
import type { ReactNode } from "react";

export function Topbar({ title }: { title: ReactNode }) {
  const { current } = roadmapProgress(loadRoadmap());
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:px-8">
      <MobileNav />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link href="/dashboard/" className="hover:text-foreground">
              <L en="Dashboard" es="Dashboard" />
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="truncate font-medium text-foreground">
            {title}
          </li>
        </ol>
      </nav>
      {current ? (
        <Badge variant="outline" className="hidden xl:inline-flex">
          <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
          <L en={`Phase ${current.id} · building`} es={`Fase ${current.id} · en construcción`} />
        </Badge>
      ) : null}
      <SiteControls />
    </header>
  );
}
