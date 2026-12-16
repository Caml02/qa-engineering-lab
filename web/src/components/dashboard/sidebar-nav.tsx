"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation, sectionHref } from "@/content/navigation";
import { cn } from "@/lib/utils";
import { L } from "@/components/site/l";

/** Grouped navigation for the dashboard. Shared by the desktop sidebar and the mobile sheet. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-6">
      {navigation.map((group) => (
        <div key={group.label.en} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase"><L {...group.label} /></p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const href = sectionHref(item.slug);
              const active = normalized === href;
              const Icon = item.icon;
              return (
                <li key={item.slug || "overview"}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-foreground",
                      active && "bg-sidebar-accent font-medium text-foreground",
                    )}
                  >
                    <Icon className={cn("size-4", active ? "text-brand" : "text-muted-foreground")} aria-hidden="true" />
                    <L {...item.title} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
