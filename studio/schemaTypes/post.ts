import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineField, defineType } from "sanity";

/** A blog post or guide for the QA community. */
export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  icon: DocumentTextIcon,
  fields: [
    defineField({ name: "title", type: "localeString", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title.en", maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "excerpt", type: "localeText", validation: (rule) => rule.required() }),
    defineField({ name: "body", type: "localeBlockContent", validation: (rule) => rule.required() }),
    defineField({
      name: "tags",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      validation: (rule) => rule.unique().max(8),
    }),
    defineField({ name: "publishedAt", type: "date", validation: (rule) => rule.required() }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title.en", subtitle: "publishedAt" } },
});
