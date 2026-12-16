import { describe, expect, it } from "vitest";
import raw from "@/content/roadmap.json";
import { loadRoadmap, roadmapProgress } from "./roadmap";

const base = {
  updated: "2026-12-16",
  phases: [
    { id: 0, title: "Zero", status: "done", summary: "First", es: { title: "Cero", summary: "Primera" } },
    { id: 1, title: "One", status: "in_progress", summary: "Second", es: { title: "Uno", summary: "Segunda" } },
    { id: 2, title: "Two", status: "planned", summary: "Third", es: { title: "Dos", summary: "Tercera" } },
  ],
};

describe("loadRoadmap", () => {
  it("accepts the committed roadmap file", () => {
    expect(() => loadRoadmap(raw)).not.toThrow();
  });

  it("rejects ids that are not sequential", () => {
    const broken = { ...base, phases: [base.phases[0], { ...base.phases[1], id: 5 }] };
    expect(() => loadRoadmap(broken)).toThrow(/sequential/);
  });

  it("rejects more than one phase in progress", () => {
    const broken = { ...base, phases: base.phases.map((p) => ({ ...p, status: "in_progress" })) };
    expect(() => loadRoadmap(broken)).toThrow(/Only one phase/);
  });

  it("rejects an unknown status", () => {
    const broken = { ...base, phases: [{ ...base.phases[0], status: "almost" }] };
    expect(() => loadRoadmap(broken)).toThrow();
  });

  it("rejects an invalid date", () => {
    expect(() => loadRoadmap({ ...base, updated: "yesterday" })).toThrow();
  });
});

describe("roadmapProgress", () => {
  it("counts done phases and finds the current one", () => {
    const progress = roadmapProgress(loadRoadmap(base));
    expect(progress).toMatchObject({ total: 3, done: 1, percent: 33 });
    expect(progress.current?.id).toBe(1);
  });

  it("returns no current phase when none is in progress", () => {
    const allDone = { ...base, phases: base.phases.map((p) => ({ ...p, status: "done" })) };
    const progress = roadmapProgress(loadRoadmap(allDone));
    expect(progress.current).toBeNull();
    expect(progress.percent).toBe(100);
  });
});
