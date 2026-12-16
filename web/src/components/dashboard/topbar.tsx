import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { loadRoadmap, roadmapProgress } from "@/lib/roadmap";
import { MobileNav } from "./mobile-nav";

export function Topbar({ title }: { title: string }) {
  const { current } = roadmapProgress(loadRoadmap());
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:px-8">
      <MobileNav />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link href="/dashboard/" className="hover:text-foreground">
              Dashboard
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
        <Badge variant="outline" className="hidden sm:inline-flex">
          <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
          Phase {current.id} · building
        </Badge>
      ) : null}
    </header>
  );
}
