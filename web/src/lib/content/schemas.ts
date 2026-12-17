import { z } from "zod";

/**
 * The shape of the site's written content. Case studies live in the repository
 * (src/content/case-studies/<slug>/), so they are reviewed in pull requests like code and
 * checked here at build time: a missing field or a broken link stops the build instead of
 * shipping a broken page.
 */
const Span = z.object({
  _type: z.literal("span"),
  _key: z.string().optional(),
  text: z.string(),
  marks: z.array(z.string()).optional(),
});
const LinkMark = z.object({ _type: z.literal("link"), _key: z.string(), href: z.string().regex(/^(https:|mailto:|\/)/) });
const Block = z.object({
  _type: z.literal("block"),
  _key: z.string(),
  style: z.string().optional(),
  listItem: z.string().optional(),
  level: z.number().optional(),
  children: z.array(Span),
  markDefs: z.array(LinkMark).optional(),
});
const CodeBlock = z.object({
  _type: z.literal("codeBlock"),
  _key: z.string(),
  language: z.string().nullish(),
  code: z.string(),
});
export const RichTextSchema = z.array(z.discriminatedUnion("_type", [Block, CodeBlock]));
export type RichText = z.infer<typeof RichTextSchema>;

const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slugs use lowercase letters, numbers and hyphens");
const HttpsUrl = z.url({ protocol: /^https$/ });
const LocalizedString = z.object({ en: z.string().min(1), es: z.string().min(1) });

/** meta.json next to each case study's en.md and es.md. */
export const CaseStudyMetaSchema = z
  .object({
    title: LocalizedString,
    summary: LocalizedString,
    publishedAt: z.iso.date(),
    tools: z.array(z.string().min(1)).default([]),
    repoUrl: HttpsUrl.optional(),
    liveUrl: HttpsUrl.optional(),
    /** Lower numbers show first on the landing page. */
    order: z.number().int().default(100),
  })
  .strict();

export type CaseStudy = z.infer<typeof CaseStudyMetaSchema> & {
  slug: string;
  body: { en: RichText; es: RichText };
};

export const CaseStudySlugSchema = Slug;
export type LocalizedValue<T> = { en: T; es?: T | null };
