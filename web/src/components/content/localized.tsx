import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { LocalizedValue, RichText as RichTextValue } from "@/sanity/schemas";

/**
 * Content from the CMS in both languages, shown like <L>. Spanish is optional in the Studio,
 * so an empty Spanish field shows the English text, marked as English for screen readers.
 */
export function LocalizedText({ value }: { value: LocalizedValue<string> }) {
  return (
    <>
      <span data-l="en" lang="en">
        {value.en}
      </span>
      <span data-l="es" lang={value.es ? "es" : "en"}>
        {value.es || value.en}
      </span>
    </>
  );
}

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="leading-7 text-muted-foreground">{children}</p>,
    h2: ({ children }) => <h2 className="mt-6 text-xl font-semibold tracking-tight">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-4 text-lg font-semibold">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-primary pl-4 text-muted-foreground italic">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-1 pl-6 text-muted-foreground">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-1 pl-6 text-muted-foreground">{children}</ol>,
  },
  marks: {
    code: ({ children }) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">{children}</code>,
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "";
      return (
        <a href={href} className="text-foreground underline underline-offset-4" rel="noopener noreferrer">
          {children}
        </a>
      );
    },
  },
  types: {
    codeBlock: ({ value }: { value: { code: string; language?: string | null } }) => (
      <pre className="overflow-x-auto rounded-lg border bg-muted/50 p-4 text-sm">
        <code data-language={value.language ?? undefined}>{value.code}</code>
      </pre>
    ),
  },
};

function RichText({ value }: { value: RichTextValue }) {
  return <PortableText value={value} components={components} />;
}

export function LocalizedRichText({ value }: { value: LocalizedValue<RichTextValue> }) {
  const es = value.es?.length ? value.es : null;
  return (
    <>
      <div data-l="en" lang="en" className="flex flex-col gap-4">
        <RichText value={value.en} />
      </div>
      <div data-l="es" lang={es ? "es" : "en"} className="flex flex-col gap-4">
        <RichText value={es ?? value.en} />
      </div>
    </>
  );
}

/** Dates are stored as YYYY-MM-DD; formatting them in UTC keeps the day the author picked. */
export function ContentDate({ value }: { value: string }) {
  const date = new Date(`${value}T00:00:00Z`);
  const format = (locale: string) =>
    date.toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return (
    <time dateTime={value}>
      <span data-l="en" lang="en">
        {format("en-US")}
      </span>
      <span data-l="es" lang="es">
        {format("es-MX")}
      </span>
    </time>
  );
}
