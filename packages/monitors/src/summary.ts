import type { MonitorCheck, MonitorInfo } from "@qa-lab/results";

const ICON = { pass: "✅", fail: "❌", error: "⚠️" } as const;

/** A Markdown table for the GitHub Actions job summary. */
export function summaryMarkdown(results: readonly { info: MonitorInfo; check: MonitorCheck }[]): string {
  const rows = results.map(({ info, check }) => {
    const failed = check.assertions.filter((a) => !a.passed).map((a) => a.name);
    const value = check.observation?.value ?? "—";
    const unit = check.observation?.value === null || !check.observation ? "" : ` ${check.observation.unit}`;
    return `| ${ICON[check.status]} ${info.name} | ${check.httpStatus ?? "—"} | ${check.durationMs} ms | ${value}${unit} | ${check.status === "error" ? (check.error ?? "—") : failed.join(", ") || "—"} |`;
  });
  return ["### Live Monitors", "", "| Monitor | HTTP | Time | Value | Failed checks |", "| --- | --- | --- | --- | --- |", ...rows, ""].join(
    "\n",
  );
}
