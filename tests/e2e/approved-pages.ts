import { readFileSync } from "node:fs";

export type Viewport = { name: string; width: number; height: number };
export type ApprovedPage = { id: string; path: string; title: string };

const raw = JSON.parse(readFileSync(new URL("./approved-pages.json", import.meta.url), "utf8")) as {
  allowedHosts: string[];
  viewports: Viewport[];
  pages: ApprovedPage[];
};

export const { allowedHosts, viewports, pages: approvedPages } = raw;

/**
 * The suite only ever opens this project's own site. A BASE_URL for any other host stops the run
 * before a browser starts, so the responsive check can't be pointed at someone else's site.
 */
export function checkedBaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`BASE_URL is not a valid URL: ${value}`);
  }
  if (!allowedHosts.includes(url.hostname)) {
    throw new Error(`BASE_URL host "${url.hostname}" is not allowed. Allowed: ${allowedHosts.join(", ")}.`);
  }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
    throw new Error("BASE_URL must use https, except for localhost.");
  }
  return url.origin;
}

/** Paths must be site-relative, so a page entry can never point at another host. */
export function isSitePath(path: string): boolean {
  return path.startsWith("/") && !path.startsWith("//") && !path.includes("\\") && !/^\/[a-z]+:/i.test(path);
}
