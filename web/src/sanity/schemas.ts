import { z } from "zod";

/**
 * What the site accepts from Sanity. Content is checked against these at build time, so a field
 * the Studio left empty or a type that changed shape stops the build instead of shipping a broken page.
 * They mirror studio/schemaTypes; Spanish is optional there and falls back to English here.
 */
const LocalizedString = z.object({ en: z.string().min(1), es: z.string().nullish() });

const Span = z.object({
  _type: z.literal("span"),
  _key: z.string().optional(),
  text: z.string(),
  marks: z.array(z.string()).optional(),
});
const LinkMark = z.object({ _type: z.literal("link"), _key: z.string(), href: z.string().regex(/^(https:|mailto:)/) });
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
const LocalizedRichText = z.object({ en: RichTextSchema.min(1), es: RichTextSchema.nullish() });

const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slugs use lowercase letters, numbers and hyphens");
const HttpsUrl = z.url({ protocol: /^https$/ });
const IsoDate = z.iso.date();
const Tags = z
  .array(z.string().min(1))
  .nullish()
  .transform((tags) => tags ?? []);

export const ProfileSchema = z.object({
  name: z.string().min(1),
  role: LocalizedString,
  bio: LocalizedString,
  skills: Tags,
  links: z
    .array(z.object({ label: z.string().min(1), url: HttpsUrl }))
    .nullish()
    .transform((links) => links ?? []),
});

export const CaseStudySchema = z.object({
  _id: z.string(),
  title: LocalizedString,
  slug: Slug,
  summary: LocalizedString,
  body: LocalizedRichText,
  tools: Tags,
  repoUrl: HttpsUrl.nullish(),
  liveUrl: HttpsUrl.nullish(),
  publishedAt: IsoDate,
});

export const PostSchema = z.object({
  _id: z.string(),
  title: LocalizedString,
  slug: Slug,
  excerpt: LocalizedString,
  body: LocalizedRichText,
  tags: Tags,
  publishedAt: IsoDate,
});

export type Profile = z.infer<typeof ProfileSchema>;
export type CaseStudy = z.infer<typeof CaseStudySchema>;
export type Post = z.infer<typeof PostSchema>;
export type LocalizedValue<T> = { en: T; es?: T | null };
