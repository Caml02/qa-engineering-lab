import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { L } from "@/components/site/l";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";
import type { Text } from "@/lib/i18n";
import type { LocalizedValue, RichText } from "@/sanity/schemas";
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

export type ContentItem = {
  href: string;
  title: LocalizedValue<string>;
  summary: LocalizedValue<string>;
  publishedAt: string;
  tags: string[];
};

/** A list of case studies or posts, newest first, or an empty state while none are published. */
export function ContentList({
  title,
  intro,
  items,
  empty,
}: {
  title: Text;
  intro: Text;
  items: ContentItem[];
  empty: { title: Text; description: Text };
}) {
  return (
    <ContentShell>
      <h1 className="text-3xl font-semibold tracking-tight">
        <L {...title} />
      </h1>
      <p className="mt-2 text-muted-foreground">
        <L {...intro} />
      </p>
      {items.length ? (
        <ul className="mt-8 flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.href}>
              <Card className="relative transition-colors hover:border-primary/40">
                <CardHeader>
                  <p className="text-sm text-muted-foreground">
                    <ContentDate value={item.publishedAt} />
                  </p>
                  <CardTitle className="text-lg">
                    <Link href={item.href} className="after:absolute after:inset-0">
                      <LocalizedText value={item.title} />
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    <LocalizedText value={item.summary} />
                  </CardDescription>
                </CardHeader>
                {item.tags.length ? <Tags tags={item.tags} /> : null}
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState className="mt-8" title={<L {...empty.title} />} description={<L {...empty.description} />} />
      )}
    </ContentShell>
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2 px-6 pb-6">
      {tags.map((tag) => (
        <li key={tag}>
          <Badge variant="outline">{tag}</Badge>
        </li>
      ))}
    </ul>
  );
}

/** One case study or post. */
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
