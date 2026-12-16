/**
 * The parts of the Vitest and Playwright JSON reports that CI evidence reads. Validated on the
 * way in, so a format change fails the step instead of publishing wrong numbers.
 */
import { z } from "zod";

/** Vitest's `json` reporter (Jest-compatible shape). */
export const VitestReportSchema = z.object({
  startTime: z.number(),
  testResults: z.array(
    z.object({
      name: z.string(),
      startTime: z.number(),
      endTime: z.number(),
      assertionResults: z.array(
        z.object({
          fullName: z.string(),
          status: z.enum(["passed", "failed", "skipped", "pending", "todo", "disabled"]),
        }),
      ),
    }),
  ),
});
export type VitestReport = z.infer<typeof VitestReportSchema>;

export type PlaywrightSuite = {
  title: string;
  specs?: {
    title: string;
    tests: { projectName: string; status: "expected" | "unexpected" | "flaky" | "skipped" }[];
  }[];
  suites?: PlaywrightSuite[];
};
const PlaywrightSuiteSchema: z.ZodType<PlaywrightSuite> = z.lazy(() =>
  z.object({
    title: z.string(),
    specs: z
      .array(
        z.object({
          title: z.string(),
          tests: z.array(
            z.object({
              projectName: z.string(),
              status: z.enum(["expected", "unexpected", "flaky", "skipped"]),
            }),
          ),
        }),
      )
      .optional(),
    suites: z.array(PlaywrightSuiteSchema).optional(),
  }),
);

/** Playwright's `json` reporter. */
export const PlaywrightReportSchema = z.object({
  stats: z.object({ startTime: z.string(), duration: z.number() }),
  suites: z.array(PlaywrightSuiteSchema),
});
export type PlaywrightReport = z.infer<typeof PlaywrightReportSchema>;
