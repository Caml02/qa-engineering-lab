import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visitorTests } from "@/lib/runner";
import { scenarioGroups, scenarios } from "./scenarios";

describe("Lab scenarios", () => {
  it("show every visitor test once, in a known group, with steps", () => {
    expect(scenarios.map((s) => s.id).sort()).toEqual(visitorTests.map((t) => t.id).sort());
    for (const scenario of scenarios) {
      expect(scenarioGroups.map((g) => g.id)).toContain(scenario.group);
      expect(scenario.steps.length).toBeGreaterThan(0);
      expect(scenario.tryPath).toMatch(/^\/demo\//);
    }
  });

  it("match what pnpm lab:run offers, which reads the Visitor run workflow", () => {
    const workflow = readFileSync(new URL("../../../.github/workflows/visitor-run.yml", import.meta.url), "utf8");
    // The same pattern as readScenarios in tests/e2e/lab-run.mjs.
    const local = [...workflow.matchAll(/^\s+([a-z0-9-]+)\) TITLE="([^"]+)" ;;$/gm)].map(([, id, title]) => ({ id, title }));
    expect(local).toEqual(visitorTests.map(({ id, title }) => ({ id, title })));
  });
});
