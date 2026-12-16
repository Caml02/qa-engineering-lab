export const site = {
  name: "QA Engineering Lab",
  tagline: "Real tests, real evidence, in one open dashboard.",
  description:
    "An open-source QA Engineering lab: Playwright end-to-end tests, API checks, synthetic monitors and CI evidence, published as a public dashboard.",
  author: "Cristian Morales",
  repoUrl: "https://github.com/Caml02/qa-engineering-lab",
  /**
   * Latest Live Monitor results, written every three hours by the monitors workflow
   * to the `data` branch. Override with NEXT_PUBLIC_MONITOR_DATA_URL, e.g. for a fork.
   */
  monitorDataUrl:
    process.env.NEXT_PUBLIC_MONITOR_DATA_URL ??
    "https://raw.githubusercontent.com/Caml02/qa-engineering-lab/data/monitors/latest.json",
  monitorWorkflowUrl: "https://github.com/Caml02/qa-engineering-lab/actions/workflows/monitors.yml",
  /**
   * Test Theater recordings on the `data` branch: index.json plus one folder per run.
   * Override with NEXT_PUBLIC_THEATER_DATA_URL, e.g. for a fork.
   */
  theaterDataUrl:
    process.env.NEXT_PUBLIC_THEATER_DATA_URL ??
    "https://raw.githubusercontent.com/Caml02/qa-engineering-lab/data/theater",
  theaterWorkflowUrl: "https://github.com/Caml02/qa-engineering-lab/actions/workflows/theater.yml",
  /**
   * CI evidence on the `data` branch: ci/index.json, written by the CI workflow after every
   * push to main. Override with NEXT_PUBLIC_CI_DATA_URL, e.g. for a fork.
   */
  ciDataUrl:
    process.env.NEXT_PUBLIC_CI_DATA_URL ?? "https://raw.githubusercontent.com/Caml02/qa-engineering-lab/data/ci",
  /** The Run it yourself function (runner/api/run.ts), a separate Vercel project. */
  runnerUrl: process.env.NEXT_PUBLIC_RUNNER_URL ?? "https://qa-lab-runner.vercel.app/api/run",
  ciWorkflowUrl: "https://github.com/Caml02/qa-engineering-lab/actions/workflows/ci.yml",
} as const;

export function repoPath(path: string) {
  return `${site.repoUrl}/blob/main/${path.replace(/^\//, "")}`;
}
