import { UserIcon } from "@sanity/icons/User";
import { defineField, defineType } from "sanity";

/** One document: who runs the lab. Shown on the landing page. No contact details beyond links. */
export const profile = defineType({
  name: "profile",
  title: "Profile",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "role", type: "localeString", validation: (rule) => rule.required() }),
    defineField({ name: "bio", type: "localeText", validation: (rule) => rule.required() }),
    defineField({
      name: "skills",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: "links",
      type: "array",
      of: [
        {
          type: "object",
          name: "profileLink",
          fields: [
            defineField({ name: "label", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "url",
              type: "url",
              validation: (rule) => rule.required().uri({ scheme: ["https"] }),
            }),
          ],
        },
      ],
      validation: (rule) => rule.max(6),
    }),
  ],
  preview: { select: { title: "name", subtitle: "role.en" } },
});
