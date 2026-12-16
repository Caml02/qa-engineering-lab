# Testing strategy

## Goals

1. Catch regressions in this project before they reach `main`.
2. Show how a QA engineer designs, runs and reports tests, with evidence anyone can inspect.
3. Never present a result that was not produced by a real run.

## Test levels

| Level | Tool | Runs on | Depends on third parties? |
| --- | --- | --- | --- |
| Unit | Vitest | Every push and pull request | No |
| End-to-end | Playwright (+ axe-core) | Every push and pull request, against the static export | No |
| API contract | Postman/Newman (phase 5) | Every push, against mocks; nightly against real APIs | Mocked in CI |
| Accessibility | axe-core in Playwright; Lighthouse CI (phase 6) | Every push | No |
| Performance | Lighthouse CI budgets, k6 (phase 6) | Nightly | No (own app only) |
| Synthetic monitors | Scheduled jobs (phase 2) | Cron in GitHub Actions | Yes, by design |
| Cross-tool comparison | Selenium WebDriver (phase 5) | Every push | No |

## Two layers

- **Deterministic layer.** Unit, E2E and API tests never call real third-party services. They use mocks (MSW, Playwright route mocking) so a failure always means our code changed.
- **Synthetic layer.** Monitors call the real public APIs on a schedule. A failure there marks the monitor as degraded and records it in history. It never blocks a merge.

## What "done" means for a feature

A feature is done only when all of these are true:

- It compiles, lint and typecheck pass.
- Unit tests cover its logic, and an E2E test covers the user path.
- There are no serious or critical axe violations on its pages.
- It works on desktop and mobile viewports.
- Its documentation and the test catalog are updated.
- An interface alone does not count as done.

## Flaky tests

- CI retries a failed E2E test once. A test that passes only on retry is reported as flaky, not as passed.
- Flaky tests get an issue with the `flaky` label and the trace from the failing attempt.
- Tests never use fixed sleeps. They wait for visible state with web-first assertions.

## Evidence

Each CI run uploads the Playwright HTML report, JSON results, traces of retried tests, videos of failures and full-page screenshots. Artifacts are kept for 14 days. From phase 4, reports are also published to GitHub Pages per commit.

## Scope and ethics

Security, load and accessibility testing target **this project's own app only**. The lab never scans or load-tests systems it does not own.
