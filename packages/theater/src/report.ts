/**
 * The parts of Playwright's JSON report (reporter: "json") that Test Theater reads.
 * Validated on the way in, so a format change in a new Playwright version fails loudly
 * instead of producing a half-empty run.
 */
import { z } from "zod";

export type ReportStep = { title: string; duration: number; error?: { message?: string }; steps?: ReportStep[] };
const StepSchema: z.ZodType<ReportStep> = z.lazy(() =>
  z.object({
    title: z.string(),
    duration: z.number(),
    error: z.object({ message: z.string().optional() }).optional(),
    steps: z.array(StepSchema).optional(),
  }),
);

const AttachmentSchema = z.object({
  name: z.string(),
  contentType: z.string(),
  path: z.string().optional(),
  body: z.string().optional(),
});

const ResultSchema = z.object({
  retry: z.number().int(),
  status: z.enum(["passed", "failed", "timedOut", "skipped", "interrupted"]).optional(),
  duration: z.number(),
  startTime: z.string(),
  errors: z.array(z.object({ message: z.string().optional() })),
  steps: z.array(StepSchema).optional(),
  attachments: z.array(AttachmentSchema),
});

const TestSchema = z.object({
  projectName: z.string(),
  status: z.enum(["expected", "unexpected", "flaky", "skipped"]),
  results: z.array(ResultSchema),
});

const SpecSchema = z.object({
  id: z.string(),
  title: z.string(),
  file: z.string(),
  line: z.number().int(),
  tests: z.array(TestSchema),
});

export type ReportSuite = { title: string; file: string; specs?: ReportSpec[]; suites?: ReportSuite[] };
const SuiteSchema: z.ZodType<ReportSuite> = z.lazy(() =>
  z.object({
    title: z.string(),
    file: z.string(),
    specs: z.array(SpecSchema).optional(),
    suites: z.array(SuiteSchema).optional(),
  }),
);

export const ReportSchema = z.object({
  config: z.object({ version: z.string() }),
  suites: z.array(SuiteSchema),
  stats: z.object({
    startTime: z.string(),
    duration: z.number(),
    expected: z.number().int(),
    unexpected: z.number().int(),
    flaky: z.number().int(),
    skipped: z.number().int(),
  }),
});

export type Report = z.infer<typeof ReportSchema>;
export type ReportSpec = z.infer<typeof SpecSchema>;
export type ReportTest = z.infer<typeof TestSchema>;
export type ReportResult = z.infer<typeof ResultSchema>;
