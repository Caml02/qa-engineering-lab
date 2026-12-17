/**
 * Integration: runs the real CLI the CI workflow runs, on report files written to disk, and reads
 * back the published index through the shared schema the dashboard uses.
 */
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { CiIndexSchema } from "@qa-lab/results";
import { describe, expect, it } from "vitest";

const run = promisify(execFile);
const cli = fileURLToPath(new URL("./cli.ts", import.meta.url));

async function workspace() {
  const root = await mkdtemp(join(tmpdir(), "evidence-cli-"));
  await mkdir(join(root, "reports"), { recursive: true });
  await writeFile(
    join(root, "reports", "web.json"),
    JSON.stringify({
      startTime: 1,
      testResults: [
        {
          name: join(root, "web/src/lib/demo-shop.test.ts"),
          startTime: 0,
          endTime: 40,
          assertionResults: [
            { fullName: "Lab Shop totals", status: "passed", failureMessages: [] },
            {
              fullName: "Lab Shop coupon",
              status: "failed",
              failureMessages: ["AssertionError: expected 45 to be 40.5"],
            },
          ],
        },
      ],
    }),
  );
  await writeFile(
    join(root, "reports", "e2e.json"),
    JSON.stringify({
      stats: { startTime: "2026-12-17T08:00:00.000Z", duration: 1000 },
      suites: [
        {
          title: "shop.spec.ts",
          specs: [
            {
              title: "sign in",
              tests: [
                { projectName: "chromium", status: "expected", results: [{}] },
                { projectName: "mobile", status: "expected", results: [{}] },
              ],
            },
          ],
        },
      ],
    }),
  );
  return root;
}

const env = (root: string) => ({
  PATH: process.env.PATH ?? "",
  GITHUB_ACTIONS: "true",
  GITHUB_WORKSPACE: root,
  GITHUB_SHA: "abcdef1234567",
  GITHUB_RUN_ID: "42",
  GITHUB_SERVER_URL: "https://github.com",
  GITHUB_REPOSITORY: "owner/repo",
  COMMIT_MESSAGE: "feat: a change\n\nbody",
  RUN_STARTED_AT: "2026-12-17T01:00:00-07:00",
});

describe("evidence CLI (integration)", () => {
  it("publishes a run the dashboard can read, with each failure's file and reason", async () => {
    const root = await workspace();
    const out = join(root, "data", "ci");
    const { stdout } = await run(
      process.execPath,
      [
        cli,
        "--out",
        out,
        "--jobs",
        "quality=failure,e2e=success",
        "--unit",
        `web=${join(root, "reports", "web.json")}`,
        "--unit",
        `runner=${join(root, "reports", "missing.json")}`,
        "--e2e",
        join(root, "reports", "e2e.json"),
      ],
      { env: env(root) },
    );
    expect(stdout).toContain("CI run gh-42-1 (fail)");

    const index = CiIndexSchema.parse(JSON.parse(await readFile(join(out, "index.json"), "utf8")));
    const [latest] = index.runs;
    expect(latest?.startedAt).toBe("2026-12-17T08:00:00.000Z");
    expect(latest?.commit).toEqual({
      sha: "abcdef1234567",
      message: "feat: a change",
      url: "https://github.com/owner/repo/commit/abcdef1234567",
    });
    const unit = latest?.suites.find((suite) => suite.id === "unit");
    expect(unit?.groups.map((group) => group.name)).toEqual(["web"]);
    expect(unit?.details).toEqual([
      { title: "web: Lab Shop coupon", file: "web/src/lib/demo-shop.test.ts", reason: "expected 45 to be 40.5" },
    ]);
    const e2e = latest?.suites.find((suite) => suite.id === "e2e");
    expect(e2e?.totals).toEqual({ passed: 2, failed: 0, flaky: 0, skipped: 0 });
    expect(JSON.stringify(index)).not.toContain(root);
  });

  it("refuses a report that is not in the expected format and publishes nothing", async () => {
    const root = await workspace();
    await writeFile(join(root, "reports", "web.json"), JSON.stringify({ tests: [] }));
    const out = join(root, "data", "ci");
    await expect(
      run(process.execPath, [cli, "--out", out, "--jobs", "quality=success", "--unit", `web=${join(root, "reports", "web.json")}`], {
        env: env(root),
      }),
    ).rejects.toThrow();
    await expect(readFile(join(out, "index.json"), "utf8")).rejects.toThrow();
  });
});
