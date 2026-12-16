import { describe, expect, it } from "vitest";
import { findSection, sectionHref, sections } from "./navigation";
import { loadRoadmap } from "@/lib/roadmap";

describe("navigation", () => {
  it("has unique slugs", () => {
    const slugs = sections.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("uses URL-safe slugs", () => {
    for (const { slug } of sections) {
      expect(slug).toMatch(/^([a-z0-9]+(-[a-z0-9]+)*)?$/);
    }
  });

  it("points every section at a phase that exists in the roadmap", () => {
    const ids = new Set(loadRoadmap().phases.map((p) => p.id));
    for (const section of sections) {
      expect(ids.has(section.phase), `${section.title} -> phase ${section.phase}`).toBe(true);
    }
  });

  it("builds trailing-slash hrefs that match the static export", () => {
    expect(sectionHref("")).toBe("/dashboard/");
    expect(sectionHref("runs")).toBe("/dashboard/runs/");
  });

  it("finds sections by slug", () => {
    expect(findSection("api")?.title).toEqual({ en: "API", es: "API" });
    expect(findSection("nope")).toBeUndefined();
  });
});
