import { existsSync, readFileSync } from "node:fs";
import type { CiRun } from "@qa-lab/results";
import { describe, expect, it } from "vitest";
import { caseResult, tallyResults, unclaimedFailures } from "@/lib/test-results";
import { automated, countInventory, inventory, manual, suiteOf } from "./inventory";
import { manualCases, parseMarks, tallyMarks } from "./manual-cases";

const root = new URL("../../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

/** Rows of docs/TEST_CATALOG.md: id, the first backticked cell, and the status when there is one. */
function catalogRows() {
  const rows: { id: string; file: string; status: string }[] = [];
  for (const line of read("docs/TEST_CATALOG.md").split("\n")) {
    const cells = line.split("|").map((cell) => cell.trim());
    const id = cells[1] ?? "";
    if (!/^[A-Z]+-\d{3}$/.test(id)) continue;
    rows.push({ id, file: (cells[2] ?? "").replaceAll("`", ""), status: cells.at(-2) ?? "" });
  }
  return rows;
}

describe("Test inventory", () => {
  const rows = catalogRows();

  it("has unique ids, in the catalog and on the dashboard", () => {
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length);
    expect(new Set(inventory.map((entry) => entry.id)).size).toBe(inventory.length);
  });

  it("lists exactly the catalog's active tests, monitors and manual cases, with the same files", () => {
    const catalogTests = rows.filter((row) => row.status === "active");
    const pushed = automated.filter((entry) => entry.runs === "push");
    expect(pushed.map((entry) => entry.id).sort()).toEqual(catalogTests.map((row) => row.id).sort());
    for (const entry of pushed) expect(entry.file, entry.id).toBe(catalogTests.find((row) => row.id === entry.id)?.file);

    const monitors = rows.filter((row) => row.id.startsWith("MON-")).map((row) => row.id);
    expect(automated.filter((entry) => entry.runs === "schedule").map((entry) => entry.id)).toEqual(monitors);
    expect(manual.map((entry) => entry.id)).toEqual(rows.filter((row) => row.id.startsWith("MT-")).map((row) => row.id));
  });

  it("points at files that exist, and an end-to-end case's words are in its spec", () => {
    for (const entry of automated) {
      expect(existsSync(new URL(entry.file, root)), `${entry.id} ${entry.file}`).toBe(true);
      const source = read(entry.file);
      for (const words of entry.match ?? []) expect(source, `${entry.id}: ${words}`).toContain(words);
      if (suiteOf(entry) === "e2e") expect(entry.match?.length, `${entry.id} needs words to match`).toBeGreaterThan(0);
    }
  });

  it("has manual cases that are complete in both languages, on pages that exist", () => {
    const ids = new Set(automated.map((entry) => entry.id));
    for (const test of manualCases) {
      expect(test.steps.length, test.id).toBeGreaterThan(0);
      for (const text of [test.title, test.setup, test.expected, ...test.steps]) {
        expect(text.en.trim(), test.id).not.toBe("");
        expect(text.es.trim(), test.id).not.toBe("");
      }
      for (const id of test.automatedBy) expect(ids.has(id), `${test.id} → ${id}`).toBe(true);
      const route = test.page === "/" ? "web/src/app/page.tsx" : `web/src/app${test.page}page.tsx`;
      expect(existsSync(new URL(route, root)), `${test.id} ${test.page}`).toBe(true);
    }
  });

  it("counts every case once, by type, manual and automated", () => {
    const counts = countInventory(inventory);
    expect(counts.total).toBe(inventory.length);
    expect(counts.manual).toBe(manualCases.length);
    expect(counts.automated + counts.manual).toBe(counts.total);
    expect(counts.byType.reduce((sum, item) => sum + item.count, 0)).toBe(counts.total);
    for (const type of ["unit", "integration", "e2e", "api", "accessibility", "visual", "responsive", "manual"] as const)
      expect(counts.byType.find((item) => item.type === type)?.count, type).toBeGreaterThan(0);
  });
});

describe("Last result of each case", () => {
  const shop = automated.find((entry) => entry.id === "S-004")!;
  const signIn = automated.find((entry) => entry.id === "S-006")!;
  const unit = automated.find((entry) => entry.id === "U-019")!;
  const counts = (failed: number) => ({ passed: 10, failed, flaky: 0, skipped: 0 });
  const run = (suites: CiRun["suites"]): CiRun => ({
    id: "gh-1-1",
    startedAt: "2026-12-17T08:00:00.000Z",
    status: "fail",
    commit: { sha: "abcdef1", message: "test" },
    jobs: [{ name: "quality", outcome: "success" }],
    suites,
    runner: { kind: "github-actions" },
  });
  const failure = {
    title: "[chromium] shop.spec.ts › Lab Shop › a full order: cart, coupon, free shipping and checkout",
    file: "tests/e2e/specs/shop.spec.ts",
    reason: "expect(locator).toHaveText() failed",
  };
  const e2e = (failed: number, details?: (typeof failure)[]) => ({
    id: "e2e" as const,
    durationMs: 1,
    totals: counts(failed),
    groups: [],
    failures: details?.map((item) => item.title) ?? [],
    ...(details ? { details } : {}),
  });

  it("names the failing case with its reason and leaves the others passed", () => {
    const latest = run([e2e(1, [failure])]);
    expect(caseResult(shop, latest)).toEqual({ state: "failed", failures: [failure] });
    expect(caseResult(signIn, latest)).toEqual({ state: "passed" });
    expect(unclaimedFailures(inventory, latest)).toEqual([]);
  });

  it("says there is no result when the suite did not run or kept too few details", () => {
    expect(caseResult(unit, run([e2e(0)])).state).toBe("unknown");
    expect(caseResult(signIn, run([e2e(2, [failure])])).state).toBe("unknown");
    expect(caseResult(signIn, run([e2e(1)])).state).toBe("unknown");
    expect(caseResult(signIn, undefined).state).toBe("unknown");
  });

  it("never asks CI about manual or scheduled cases, and tallies every case once", () => {
    const latest = run([e2e(1, [failure])]);
    expect(caseResult(manual[0]!, latest).state).toBe("manual");
    expect(caseResult(automated.find((entry) => entry.runs === "schedule")!, latest).state).toBe("scheduled");
    const tally = tallyResults(inventory, latest);
    expect(Object.values(tally).reduce((sum, value) => sum + value, 0)).toBe(inventory.length);
    expect(tally.failed).toBe(1);
  });

  it("keeps a failure no case claims, so it still shows", () => {
    const stray = { title: "web: something new", file: "web/src/new.test.ts", reason: "boom" };
    const latest = run([{ ...e2e(0), id: "unit", totals: counts(1), details: [stray] }]);
    expect(unclaimedFailures(inventory, latest)).toEqual([stray]);
  });
});

describe("Manual marks", () => {
  it("keeps only known cases and marks from what the browser saved, and tallies them", () => {
    expect(parseMarks(null)).toEqual({});
    expect(parseMarks("not json")).toEqual({});
    expect(parseMarks("[]")).toEqual({});
    const marks = parseMarks(JSON.stringify({ "MT-001": "passed", "MT-002": "failed", "MT-003": "maybe", "MT-999": "passed" }));
    expect(marks).toEqual({ "MT-001": "passed", "MT-002": "failed" });
    expect(tallyMarks(marks)).toEqual({ passed: 1, failed: 1, blocked: 0, notRun: manualCases.length - 2 });
  });
});
