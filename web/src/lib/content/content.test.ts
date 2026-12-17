import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadCaseStudies } from "./case-studies";
import { markdownToRichText } from "./markdown";
import { RichTextSchema } from "./schemas";

describe("markdownToRichText", () => {
  it("turns headings, paragraphs, lists, quotes and code into blocks", () => {
    const blocks = markdownToRichText(
      ["## Goal", "", "First line", "continues here.", "", "- one", "1. two", "> quoted", "```ts", "expect(1).toBe(1)", "```"].join(
        "\n",
      ),
    );
    expect(blocks.map((b) => (b._type === "block" ? [b.style, b.listItem ?? null] : ["code", null]))).toEqual([
      ["h2", null],
      ["normal", null],
      ["normal", "bullet"],
      ["normal", "number"],
      ["blockquote", null],
      ["code", null],
    ]);
    const paragraph = blocks[1];
    expect(paragraph._type === "block" && paragraph.children[0].text).toBe("First line continues here.");
    const code = blocks[5];
    expect(code._type === "codeBlock" && code.language).toBe("ts");
    expect(RichTextSchema.safeParse(blocks).success).toBe(true);
  });

  it("marks inline code, bold and safe links", () => {
    const [block] = markdownToRichText("Run `pnpm check`, **always**, see [the repo](https://github.com/x/y).");
    if (block._type !== "block") throw new Error("expected a text block");
    expect(block.children.map((c) => [c.text, c.marks])).toEqual([
      ["Run ", []],
      ["pnpm check", ["code"]],
      [", ", []],
      ["always", ["strong"]],
      [", see ", []],
      ["the repo", [block.markDefs![0]._key]],
      [".", []],
    ]);
    expect(block.markDefs![0].href).toBe("https://github.com/x/y");
  });

  it("keeps a link that is not https or a site path as plain text", () => {
    const [block] = markdownToRichText("[click](javascript:alert(1)) and <b>html</b>");
    if (block._type !== "block") throw new Error("expected a text block");
    expect(block.markDefs).toEqual([]);
    expect(block.children.map((c) => c.text).join("")).toBe("[click](javascript:alert(1)) and <b>html</b>");
  });
});

function fixture(meta: object, files: Record<string, string> = { "en.md": "Hello", "es.md": "Hola" }, slug = "demo") {
  const dir = mkdtempSync(path.join(tmpdir(), "cases-"));
  mkdirSync(path.join(dir, slug));
  writeFileSync(path.join(dir, slug, "meta.json"), JSON.stringify(meta));
  for (const [name, text] of Object.entries(files)) writeFileSync(path.join(dir, slug, name), text);
  return dir;
}

const meta = {
  title: { en: "Checkout suite", es: "Suite de pago" },
  summary: { en: "What was tested.", es: "Qué se probó." },
  publishedAt: "2026-12-16",
};

describe("loadCaseStudies", () => {
  it("reads every case study shipped with the site", () => {
    const studies = loadCaseStudies(path.join(__dirname, "../../content/case-studies"));
    expect(studies.length).toBeGreaterThan(0);
    for (const study of studies) {
      expect(study.body.en.length).toBeGreaterThan(0);
      expect(study.body.es.length).toBeGreaterThan(0);
    }
  });

  it("fills defaults and keeps the folder name as the slug", () => {
    const [study] = loadCaseStudies(fixture(meta));
    expect(study.slug).toBe("demo");
    expect(study.tools).toEqual([]);
  });

  it("names the field that broke the contract", () => {
    expect(() => loadCaseStudies(fixture({ ...meta, title: { en: "Only English" } }))).toThrow(/demo.*title\.es/);
    expect(() => loadCaseStudies(fixture({ ...meta, repoUrl: "http://example.com" }))).toThrow(/repoUrl/);
    expect(() => loadCaseStudies(fixture({ ...meta, extra: true }))).toThrow(/meta\.json/);
  });

  it("refuses a missing translation and a bad folder name", () => {
    expect(() => loadCaseStudies(fixture(meta, { "en.md": "Hello" }))).toThrow();
    expect(() => loadCaseStudies(fixture(meta, { "en.md": "Hello", "es.md": "" }))).toThrow(/es\.md is empty/);
    expect(() => loadCaseStudies(fixture(meta, undefined, "Bad_Name"))).toThrow(/folder names/);
  });
});
