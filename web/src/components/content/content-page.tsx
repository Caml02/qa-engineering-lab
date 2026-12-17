import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { L } from "@/components/site/l";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";
import type { Text } from "@/lib/i18n";
import type { LocalizedValue, RichText } from "@/lib/content/schemas";
import { ContentDate, LocalizedRichText, LocalizedText } from "./localized";

export function ContentShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

/** One case study. */
export function ContentArticle({
  back,
  title,
  summary,
  publishedAt,
  tags,
  body,
  links,
}: {
  back: { href: string; label: Text };
  title: LocalizedValue<string>;
  summary: LocalizedValue<string>;
  publishedAt: string;
  tags: string[];
  body: LocalizedValue<RichText>;
  links?: { href: string; label: Text }[];
}) {
  return (
    <ContentShell>
      <Link
        href={back.href}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <L {...back.label} />
      </Link>
      <article className="mt-6">
        <header>
          <p className="text-sm text-muted-foreground">
            <ContentDate value={publishedAt} />
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            <LocalizedText value={title} />
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            <LocalizedText value={summary} />
          </p>
          {tags.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag}>
                  <Badge variant="outline">{tag}</Badge>
                </li>
              ))}
            </ul>
          ) : null}
          {links?.length ? (
            <ul className="mt-4 flex flex-wrap gap-4 text-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="underline underline-offset-4" rel="noopener noreferrer">
                    <L {...link.label} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </header>
        <div className="mt-8 flex flex-col gap-4">
          <LocalizedRichText value={body} />
        </div>
      </article>
    </ContentShell>
  );
}
