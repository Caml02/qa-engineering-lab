import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { markdownToRichText } from "./markdown";
import { CaseStudyMetaSchema, CaseStudySlugSchema, RichTextSchema, type CaseStudy } from "./schemas";

/**
 * Case studies are files in the repository, read at build time:
 *   src/content/case-studies/<slug>/meta.json  title, summary, date, tools, links
 *   src/content/case-studies/<slug>/en.md      the body in English
 *   src/content/case-studies/<slug>/es.md      the body in Spanish
 * Both languages are required, so a page never falls back to the wrong one.
 */
export const caseStudiesDir = path.join(process.cwd(), "src/content/case-studies");

export function loadCaseStudies(dir = caseStudiesDir): CaseStudy[] {
  const slugs = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  return slugs
    .map((slug) => loadCaseStudy(dir, slug))
    .sort((a, b) => a.order - b.order || b.publishedAt.localeCompare(a.publishedAt));
}

function loadCaseStudy(dir: string, slug: string): CaseStudy {
  const where = `case study "${slug}"`;
  const parsedSlug = CaseStudySlugSchema.safeParse(slug);
  if (!parsedSlug.success) throw new Error(`${where}: folder names use lowercase letters, numbers and hyphens`);
  const read = (file: string) => readFileSync(path.join(dir, slug, file), "utf8");

  const meta = CaseStudyMetaSchema.safeParse(JSON.parse(read("meta.json")));
  if (!meta.success) {
    const issues = meta.error.issues.map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`);
    throw new Error(`${where} meta.json: ${issues.slice(0, 5).join("; ")}`);
  }
  const body = { en: markdownToRichText(read("en.md")), es: markdownToRichText(read("es.md")) };
  for (const locale of ["en", "es"] as const) {
    if (!RichTextSchema.min(1).safeParse(body[locale]).success) throw new Error(`${where} ${locale}.md is empty`);
  }
  return { ...meta.data, slug, body };
}

let cached: CaseStudy[] | undefined;
export function getCaseStudies(): CaseStudy[] {
  cached ??= loadCaseStudies();
  return cached;
}
