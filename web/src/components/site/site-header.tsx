import Link from "next/link";
import { Brand } from "@/components/dashboard/brand";
import { cn } from "@/lib/utils";
import { site } from "@/content/site";
import { L } from "./l";
import { SiteControls } from "./site-controls";
import { SiteMenu } from "./site-menu";
import { siteNav } from "./site-nav";

/** Top bar for the public pages. The landing page floats it over the hero; other pages keep it at the top. */
export function SiteHeader({ floating = false }: { floating?: boolean }) {
  return (
    <header
      className={cn("inset-x-0 top-0 z-40 border-b bg-background/70 backdrop-blur", floating ? "fixed" : "sticky")}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand />
        <div className="flex items-center gap-3">
          <p id="site-nav-label" className="sr-only">
            <L en="Main" es="Principal" />
          </p>
          <nav
            aria-labelledby="site-nav-label"
            className="hidden items-center gap-5 text-sm text-muted-foreground md:flex"
          >
            {siteNav.map(({ href, label, external }) =>
              external ? (
                <a key={href} href={href} className="hover:text-foreground">
                  <L {...label} />
                </a>
              ) : (
                <Link key={href} href={href} className="hover:text-foreground">
                  <L {...label} />
                </Link>
              ),
            )}
          </nav>
          <SiteControls />
          <SiteMenu />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>
          <L
            en={`Built by ${site.author}. Code under MIT, docs under CC BY 4.0.`}
            es={`Hecho por ${site.author}. Código bajo MIT, documentación bajo CC BY 4.0.`}
          />
        </p>
        <a href={site.repoUrl} className="hover:text-foreground">
          <L en="Contribute on GitHub" es="Contribuye en GitHub" />
        </a>
      </div>
    </footer>
  );
}
