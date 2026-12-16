import { CaseIcon } from "@sanity/icons/Case";
import { defineField, defineType } from "sanity";

/** A QA project written up: the problem, what was tested, how, and what came of it. */
export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study",
  type: "document",
  icon: CaseIcon,
  fields: [
    defineField({ name: "title", type: "localeString", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title.en", maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "summary", type: "localeText", validation: (rule) => rule.required() }),
    defineField({ name: "body", type: "localeBlockContent", validation: (rule) => rule.required() }),
    defineField({
      name: "tools",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      validation: (rule) => rule.unique().max(12),
    }),
    defineField({
      name: "repoUrl",
      title: "Repository URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "liveUrl",
      title: "Live URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
    defineField({ name: "publishedAt", type: "date", validation: (rule) => rule.required() }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title.en", subtitle: "publishedAt" } },
});
