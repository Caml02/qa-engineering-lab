import { createClient } from "@sanity/client";
import { z } from "zod";
import { caseStudiesQuery, postsQuery, profileQuery } from "./queries";
import { CaseStudySchema, PostSchema, ProfileSchema } from "./schemas";
import type { CaseStudy, Post, Profile } from "./schemas";

/**
 * Editable content comes from Sanity at build time; the static export carries no client, token
 * or project ID to the browser. Without SANITY_PROJECT_ID (local work, CI, forks) the site builds
 * with no CMS content and shows its empty states. Only published documents are read, and no token
 * is used, so the dataset has to be public. A failed request stops the build instead of hiding content.
 */
export const sanityConfig = {
  projectId: process.env.SANITY_PROJECT_ID ?? "",
  dataset: process.env.SANITY_DATASET ?? "production",
  apiVersion: "2026-12-16",
};

export function sanityConfigured() {
  return /^[a-z0-9]+$/.test(sanityConfig.projectId);
}

let client: ReturnType<typeof createClient> | undefined;

async function fetchContent<T extends z.ZodType>(query: string, schema: T, label: string): Promise<z.infer<T> | null> {
  if (!sanityConfigured()) return null;
  client ??= createClient({ ...sanityConfig, useCdn: false, perspective: "published" });
  const data: unknown = await client.fetch(query);
  return parseContent(data, schema, label);
}

/** Parses Sanity data and names the document and field that broke the contract. */
export function parseContent<T extends z.ZodType>(data: unknown, schema: T, label: string): z.infer<T> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const where = result.error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Sanity ${label} does not match the site's schema: ${where}`);
}

const cache = new Map<string, Promise<unknown>>();
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, load());
  return cache.get(key) as Promise<T>;
}

export function getProfile(): Promise<Profile | null> {
  return once("profile", () => fetchContent(profileQuery, ProfileSchema.nullable(), "profile"));
}

export async function getCaseStudies(): Promise<CaseStudy[]> {
  return (
    (await once("caseStudies", () => fetchContent(caseStudiesQuery, z.array(CaseStudySchema), "case studies"))) ?? []
  );
}

export async function getPosts(): Promise<Post[]> {
  return (await once("posts", () => fetchContent(postsQuery, z.array(PostSchema), "blog posts"))) ?? [];
}

/**
 * A static export needs at least one path for a dynamic route. With no documents the route gets
 * this one placeholder, which renders the not-found page and is linked from nowhere.
 */
export const NO_CONTENT_SLUG = "none";

export function slugParams(items: { slug: string }[]) {
  return items.length ? items.map(({ slug }) => ({ slug })) : [{ slug: NO_CONTENT_SLUG }];
}
