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
          failureMessages: z.array(z.string()).nullish(),
        }),
      ),
    }),
  ),
});
export type VitestReport = z.infer<typeof VitestReportSchema>;

export type PlaywrightTest = {
  projectName: string;
  status: "expected" | "unexpected" | "flaky" | "skipped";
  /** One entry per attempt; the last one says why the test finally failed. */
  results?: { error?: { message?: string } }[];
};

export type PlaywrightSuite = {
  title: string;
  specs?: {
    title: string;
    tests: PlaywrightTest[];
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
              results: z
                .array(z.object({ error: z.object({ message: z.string().optional() }).optional() }))
                .optional(),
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
