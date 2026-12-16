import { BookOpen, GitBranch } from "lucide-react";
import { repoPath, site } from "@/content/site";
import { Brand } from "./brand";
import { SidebarNav } from "./sidebar-nav";
import { L } from "@/components/site/l";

export function AppSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4 lg:flex">
      <Brand />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav />
      </div>
      <SidebarFooter />
    </aside>
  );
}

export function SidebarFooter() {
  return (
    <div className="flex flex-col gap-1 border-t border-sidebar-border pt-4 text-sm">
      <a
        href={repoPath("docs/TESTING_STRATEGY.md")}
        className="flex items-center gap-2.5 rounded-md px-3 py-2 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
      >
        <BookOpen className="size-4" aria-hidden="true" />
        <L en="Documentation" es="Documentación" />
      </a>
      <a
        href={site.repoUrl}
        className="flex items-center gap-2.5 rounded-md px-3 py-2 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
      >
        <GitBranch className="size-4" aria-hidden="true" />
        <L en="Source on GitHub" es="Código en GitHub" />
      </a>
    </div>
  );
}
