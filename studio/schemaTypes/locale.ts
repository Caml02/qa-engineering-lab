import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * The site is written in English and Spanish and shows one of them at a time, so every piece of
 * visitor-facing text is stored once per language on the same document (field-level localization).
 * English is required; Spanish is optional and the site falls back to English when it is empty.
 */
export const languages = [
  { id: "en", title: "English" },
  { id: "es", title: "Español" },
] as const;

const required = (id: string) => id === "en";

export const localeString = defineType({
  name: "localeString",
  title: "Text in both languages",
  type: "object",
  fields: languages.map(({ id, title }) =>
    defineField({
      name: id,
      title,
      type: "string",
      validation: (rule) => (required(id) ? rule.required() : rule),
    }),
  ),
});

export const localeText = defineType({
  name: "localeText",
  title: "Paragraph in both languages",
  type: "object",
  fields: languages.map(({ id, title }) =>
    defineField({
      name: id,
      title,
      type: "text",
      rows: 3,
      validation: (rule) => (required(id) ? rule.required() : rule),
    }),
  ),
});

const blocks = [
  defineArrayMember({
    type: "block",
    styles: [
      { title: "Normal", value: "normal" },
      { title: "Heading", value: "h2" },
      { title: "Subheading", value: "h3" },
      { title: "Quote", value: "blockquote" },
    ],
    marks: {
      decorators: [
        { title: "Bold", value: "strong" },
        { title: "Italic", value: "em" },
        { title: "Code", value: "code" },
      ],
      annotations: [
        defineArrayMember({
          name: "link",
          type: "object",
          title: "Link",
          fields: [
            defineField({
              name: "href",
              type: "url",
              validation: (rule) => rule.required().uri({ scheme: ["https", "mailto"] }),
            }),
          ],
        }),
      ],
    },
  }),
  defineArrayMember({
    name: "codeBlock",
    title: "Code",
    type: "object",
    fields: [
      defineField({ name: "language", type: "string", description: "For example ts, bash or yaml." }),
      defineField({ name: "code", type: "text", rows: 8, validation: (rule) => rule.required() }),
    ],
    preview: { select: { title: "language", subtitle: "code" } },
  }),
];

export const localeBlockContent = defineType({
  name: "localeBlockContent",
  title: "Rich text in both languages",
  type: "object",
  fields: languages.map(({ id, title }) =>
    defineField({
      name: id,
      title,
      type: "array",
      of: blocks,
      validation: (rule) => (required(id) ? rule.required().min(1) : rule),
    }),
  ),
});
