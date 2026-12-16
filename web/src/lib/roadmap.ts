import { z } from "zod";
import raw from "@/content/roadmap.json";

export const phaseStatus = z.enum(["done", "in_progress", "planned"]);
export type PhaseStatus = z.infer<typeof phaseStatus>;

export const phaseSchema = z.object({
  id: z.number().int().nonnegative(),
  title: z.string().min(1),
  status: phaseStatus,
  summary: z.string().min(1),
  /** Spanish title and summary, shown when the visitor picks Spanish. */
  es: z.object({ title: z.string().min(1), summary: z.string().min(1) }),
});
export type Phase = z.infer<typeof phaseSchema>;

export const roadmapSchema = z
  .object({
    updated: z.iso.date(),
    phases: z.array(phaseSchema).min(1),
  })
  .superRefine((roadmap, ctx) => {
    roadmap.phases.forEach((phase, index) => {
      if (phase.id !== index) {
        ctx.addIssue({
          code: "custom",
          message: `Phase ids must be sequential: expected ${index}, got ${phase.id}`,
          path: ["phases", index, "id"],
        });
      }
    });
    const active = roadmap.phases.filter((p) => p.status === "in_progress");
    if (active.length > 1) {
      ctx.addIssue({ code: "custom", message: "Only one phase can be in progress", path: ["phases"] });
    }
  });
export type Roadmap = z.infer<typeof roadmapSchema>;

/** Parses the roadmap at build time, so an invalid file fails the build instead of rendering. */
export function loadRoadmap(input: unknown = raw): Roadmap {
  return roadmapSchema.parse(input);
}

export function roadmapProgress(roadmap: Roadmap) {
  const total = roadmap.phases.length;
  const done = roadmap.phases.filter((p) => p.status === "done").length;
  const current = roadmap.phases.find((p) => p.status === "in_progress") ?? null;
  return { total, done, percent: Math.round((done / total) * 100), current };
}
