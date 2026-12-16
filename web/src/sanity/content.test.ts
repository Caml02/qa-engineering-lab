import { describe, expect, it } from "vitest";
import { z } from "zod";
import { NO_CONTENT_SLUG, parseContent, sanityConfigured, slugParams } from "./content";
import { caseStudiesQuery, postsQuery, profileQuery } from "./queries";
import { CaseStudySchema, PostSchema, ProfileSchema } from "./schemas";

const block = (text: string, key = "b1") => ({
  _type: "block",
  _key: key,
  style: "normal",
  children: [{ _type: "span", _key: `${key}s`, text, marks: [] }],
  markDefs: [],
});

const caseStudy = {
  _id: "c1",
  title: { en: "Checkout suite", es: "Suite de pago" },
  slug: "checkout-suite",
  summary: { en: "What was tested.", es: null },
  body: { en: [block("Body"), { _type: "codeBlock", _key: "c", language: "ts", code: "expect(1).toBe(1)" }] },
  tools: ["Playwright"],
  repoUrl: "https://github.com/Caml02/qa-engineering-lab",
  liveUrl: null,
  publishedAt: "2026-12-16",
};

describe("Sanity content contract", () => {
  it("accepts a complete case study and defaults missing lists", () => {
    const parsed = parseContent(caseStudy, CaseStudySchema, "case study");
    expect(parsed.summary.es).toBeNull();
    expect(parseContent({ ...caseStudy, tools: null }, CaseStudySchema, "case study").tools).toEqual([]);
  });

  it("names the field that broke the contract", () => {
    expect(() => parseContent({ ...caseStudy, title: { es: "Solo español" } }, CaseStudySchema, "case study")).toThrow(
      /case study does not match.*title\.en/,
    );
  });

  it("refuses links that are not https", () => {
    expect(() => parseContent({ ...caseStudy, repoUrl: "http://example.com" }, CaseStudySchema, "case study")).toThrow(
      /repoUrl/,
    );
    const javascriptLink = {
      ...block("click"),
      markDefs: [{ _type: "link", _key: "l", href: "javascript:alert(1)" }],
    };
    expect(() => parseContent({ ...caseStudy, body: { en: [javascriptLink] } }, CaseStudySchema, "case study")).toThrow(
      /href/,
    );
  });

  it("refuses an empty English body and odd slugs", () => {
    expect(() => parseContent({ ...caseStudy, body: { en: [] } }, CaseStudySchema, "x")).toThrow(/body\.en/);
    expect(() => parseContent({ ...caseStudy, slug: "Bad Slug" }, CaseStudySchema, "x")).toThrow(/slug/);
  });

  it("accepts posts, a profile and no profile at all", () => {
    const post = { ...caseStudy, excerpt: caseStudy.summary, tags: ["guides"] };
    expect(parseContent([post], z.array(PostSchema), "posts")).toHaveLength(1);
    expect(parseContent(null, ProfileSchema.nullable(), "profile")).toBeNull();
    const profile = {
      name: "Cristian",
      role: { en: "QA Engineer" },
      bio: { en: "Bio", es: "Bio" },
      skills: null,
      links: null,
    };
    expect(parseContent(profile, ProfileSchema.nullable(), "profile")).toMatchObject({ skills: [], links: [] });
  });

  it("only asks for published fields the schemas know", () => {
    for (const query of [profileQuery, caseStudiesQuery, postsQuery]) expect(query).not.toMatch(/drafts\./);
    expect(caseStudiesQuery).toContain('"slug": slug.current');
  });

  it("gives an empty dynamic route one placeholder path", () => {
    expect(slugParams([])).toEqual([{ slug: NO_CONTENT_SLUG }]);
    expect(slugParams([{ slug: "a" }, { slug: "b" }])).toEqual([{ slug: "a" }, { slug: "b" }]);
  });

  it("stays off without a project ID", () => {
    expect(sanityConfigured()).toBe(false);
  });
});
