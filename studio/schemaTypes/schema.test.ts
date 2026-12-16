import { describe, expect, it } from "vitest";
import { languages } from "./locale";
import { schemaTypes, singletonTypes } from ".";

type Field = { name: string; type: string };
type SchemaType = { name: string; type: string; fields?: Field[] };

const types = schemaTypes as unknown as SchemaType[];
const byName = new Map(types.map((type) => [type.name, type]));
const documents = types.filter((type) => type.type === "document");

describe("content model", () => {
  it("has the documents the site reads", () => {
    expect(documents.map((type) => type.name).sort()).toEqual(["caseStudy", "post", "profile"]);
  });

  it("stores every localized type in English and Spanish", () => {
    for (const name of ["localeString", "localeText", "localeBlockContent"]) {
      expect(byName.get(name)?.fields?.map((field) => field.name)).toEqual(languages.map(({ id }) => id));
    }
  });

  it("uses localized types for visitor-facing text", () => {
    const textFields = {
      caseStudy: ["title", "summary", "body"],
      post: ["title", "excerpt", "body"],
      profile: ["role", "bio"],
    };
    for (const [type, names] of Object.entries(textFields)) {
      for (const name of names) {
        const field = byName.get(type)?.fields?.find((candidate) => candidate.name === name);
        expect(field?.type, `${type}.${name}`).toMatch(/^locale/);
      }
    }
  });

  it("gives listed documents a slug and a publish date", () => {
    for (const type of ["caseStudy", "post"]) {
      const names = byName.get(type)?.fields?.map((field) => field.name);
      expect(names).toEqual(expect.arrayContaining(["slug", "publishedAt"]));
    }
  });

  it("only lists real document types as singletons", () => {
    for (const name of singletonTypes) expect(byName.get(name)?.type).toBe("document");
  });

  it("has no field that could hold a secret", () => {
    const risky = /token|secret|password|apikey|api_key/i;
    for (const type of types) for (const field of type.fields ?? []) expect(field.name).not.toMatch(risky);
  });
});
