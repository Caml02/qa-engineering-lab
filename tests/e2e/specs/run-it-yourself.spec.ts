import { readFileSync } from "node:fs";
import { RUNNER, THEATER_DATA, TURNSTILE, expect, test } from "./support";

// Synthetic Test Theater files, see fixtures/README.md. The newest run is marked as the visitor's.
const fixtureIndex = JSON.parse(readFileSync(new URL("../fixtures/theater/index.json", import.meta.url), "utf8"));
const run = readFileSync(new URL("../fixtures/theater/run.json", import.meta.url), "utf8");
const configured = { configured: true, siteKey: "test-site-key", limit: 6, remaining: 5, activeRunUrl: null };

/** A stand-in for Cloudflare Turnstile that passes at once with a fixed token. */
const fakeTurnstile = `window.turnstile = {
  render(element, options) {
    window.__turnstileOptions = { sitekey: options.sitekey, action: options.action };
    setTimeout(() => options.callback("fake-token"), 0);
    return "widget-1";
  },
  remove() {},
};`;

test.describe("Run it yourself", () => {
  test("while it is off, explains why and offers the recordings and the local command", async ({ page }) => {
    await page.goto("/dashboard/runs/");
    const panel = page.getByTestId("run-it-yourself");
    await expect(panel.getByRole("heading", { name: "Run it yourself" })).toBeVisible();
    await expect(page.getByTestId("runner-status")).toContainText("isn't switched on yet");
    await expect(panel.getByRole("button", { name: "Run this test" })).toHaveCount(0);
    await expect(panel.getByRole("radio")).toHaveCount(8);
    const command = page.getByTestId("local-command");
    await expect(command).toContainText("pnpm lab:run search");
    await panel.getByRole("radio", { name: "Three wrong passwords lock the sign-in" }).check();
    await expect(command).toContainText("pnpm lab:run lockout");
  });

  test("sends only the chosen test id and a human-check token, then opens the recording", async ({ page }) => {
    let visitorRunPublished = false;
    await page.route(THEATER_DATA, (route) => {
      const url = route.request().url();
      if (url.endsWith("/theater/index.json")) {
        const runs = fixtureIndex.runs.map((r: { runner: object }, i: number) =>
          i === 0 && visitorRunPublished ? { ...r, trigger: "visitor", runner: { ...r.runner, runId: "42" } } : r,
        );
        return route.fulfill({ contentType: "application/json", body: JSON.stringify({ ...fixtureIndex, runs }) });
      }
      if (url.endsWith("/run.json")) return route.fulfill({ contentType: "application/json", body: run });
      return route.fulfill({ status: 404, body: "Not found" });
    });
    await page.route(TURNSTILE, (route) => route.fulfill({ contentType: "text/javascript", body: fakeTurnstile }));
    const posts: unknown[] = [];
    await page.route(RUNNER, (route) => {
      if (route.request().method() === "GET") {
        return route.fulfill({ contentType: "application/json", body: JSON.stringify(configured) });
      }
      posts.push(route.request().postDataJSON());
      visitorRunPublished = true;
      return route.fulfill({
        status: 202,
        contentType: "application/json",
        body: JSON.stringify({
          started: true,
          test: "full-order",
          runId: "42",
          runUrl: "https://github.com/Caml02/qa-engineering-lab/actions/runs/42",
          startedAt: new Date().toISOString(),
        }),
      });
    });

    await page.clock.install();
    await page.goto("/dashboard/runs/");
    const panel = page.getByTestId("run-it-yourself");
    await expect(page.getByTestId("runner-status")).toContainText("5 of 6 visitor runs left this hour.");
    await panel.getByRole("radio", { name: "A full order with coupon and checkout" }).check();
    await panel.getByRole("button", { name: "Run this test" }).click();

    const started = page.getByTestId("visitor-run");
    await expect(started).toContainText("Started. GitHub Actions is recording the test now.");
    await expect(started.getByRole("link", { name: /live log/ })).toHaveAttribute("href", /\/actions\/runs\/42$/);
    expect(posts).toEqual([{ test: "full-order", token: "fake-token" }]);
    expect(
      await page.evaluate(() => (window as unknown as { __turnstileOptions: unknown }).__turnstileOptions),
    ).toEqual({
      sitekey: "test-site-key",
      action: "run-test",
    });

    await page.clock.fastForward(15_000);
    const watch = started.getByRole("link", { name: "The recording is ready. Watch it" });
    await expect(watch).toHaveAttribute("href", "/dashboard/runs/?run=fixture-run-2");
    await watch.click();
    await expect(page.getByTestId("run-fixture-run-2")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("run-fixture-run-2")).toContainText("Started by a visitor");
  });

  test("explains a refusal and points to the run already going", async ({ page }) => {
    await page.route(TURNSTILE, (route) => route.fulfill({ contentType: "text/javascript", body: fakeTurnstile }));
    await page.route(RUNNER, (route) =>
      route.request().method() === "GET"
        ? route.fulfill({ contentType: "application/json", body: JSON.stringify(configured) })
        : route.fulfill({
            status: 409,
            contentType: "application/json",
            body: JSON.stringify({
              error: "busy",
              runUrl: "https://github.com/Caml02/qa-engineering-lab/actions/runs/7",
            }),
          }),
    );
    await page.goto("/dashboard/runs/");
    await page.getByTestId("run-it-yourself").getByRole("button", { name: "Run this test" }).click();
    const alert = page.getByTestId("runner-refusal");
    await expect(alert).toContainText("Another visitor's run is going right now.");
    await expect(alert.getByRole("link")).toHaveAttribute("href", /\/actions\/runs\/7$/);
  });
});
