# Architecture

## Overview

The lab is **static first**. Tests and monitors run in GitHub Actions, write their results as JSON, and the dashboard reads those files when it is built. The built site is plain HTML, CSS and JavaScript served by GitHub Pages at no cost.

```
 GitHub Actions                     Repository                    GitHub Pages
 ─────────────                      ──────────                    ────────────
 E2E / API / a11y jobs ──results──▶ data branch (JSON history) ─▶ next build ─▶ static dashboard
 Scheduled monitors   ──results──▶                                   ▲
 Playwright reports   ──artifacts─▶ Pages (HTML report, traces) ─────┘
```

A live runner on a small VPS (phase 9) adds streaming of in-progress runs. Until then, "live" means recorded runs and CI runs started from the dashboard.

## Parts

| Part | Path | Purpose | Status |
| --- | --- | --- | --- |
| Web app | `web/` | Landing page and dashboard (Next.js App Router, static export) | Phase 1, live on Vercel |
| E2E suite | `tests/e2e/` | Playwright specs against the exported site, desktop and mobile | Phase 1 (smoke), phase 3 (full) |
| Results package | `packages/results/` (`@qa-lab/results`) | One Zod schema for every result: monitor checks now, test cases from phase 3 | Phase 2 |
| Monitors | `packages/monitors/` (`@qa-lab/monitors`) | One file per public data source with its contract assertions, run every 3 hours | Phase 2 |
| Selenium examples | `examples/selenium/` | The same scenarios as Playwright, for comparison | Phase 5 |
| Runner | `runner/` | Containerized live runner with a closed test catalog | Phase 9 |

## Live Monitors data flow

```
GitHub Actions (every 3 h)          data branch                         Browser
monitors.yml ──► @qa-lab/monitors ──► monitors/<id>.json (history) ──► /dashboard/monitors
                 validates with        monitors/latest.json  ─────────►  validates again with
                 @qa-lab/results                                         @qa-lab/results
```

- Each check records the HTTP status, the response time, every assertion with expected and actual values, the value read and the CI run that produced it.
- History keeps the newest 500 checks per monitor (about two months).
- The site is static, so the browser downloads `latest.json` from the `data` branch at view time. That needs the repository to be public. See [ADR 0007](adr/0007-monitor-data-on-a-branch.md).
- CI and E2E tests never call the providers. They use synthetic fixtures, labelled as such.

## Data rules

1. A number on the dashboard must come from a stored result file. If no file exists, the page shows an empty state ([ADR 0003](adr/0003-no-fake-data.md)).
2. Every result records the commit, the date, the tool version and the environment.
3. Results are validated with Zod when they are written and again before they are shown. An invalid file is never rendered: the page says it could not be read.
4. Editorial content (case studies) is Markdown and JSON in `web/src/content`, read at build time (ADR 0011). Test results never live there or in a CMS.

## Running tests from the dashboard (phase 4)

Visitors can start a test without getting a terminal or arbitrary execution:

1. The dashboard shows a fixed catalog of approved tests.
2. A small serverless function checks a human-verification token and a global rate limit, then asks GitHub to run one fixed workflow with an allowlisted test id. It holds a fine-grained token limited to this repository's Actions.
3. The dashboard follows the run through GitHub's public API and shows its steps as they finish.
4. When the run ends, the video, trace and report appear in the Test Theater.

Any hosted piece here (for example the serverless function) needs the maintainer's approval before it is created, even on a free plan.

## Static export constraints

The site uses `output: "export"`. That rules out server-only features such as Route Handlers that read the request, cookies, rewrites, Server Actions, Cache Components and Partial Prefetching. Pages with dynamic segments must list their params with `generateStaticParams` and set `dynamicParams = false`. See [ADR 0002](adr/0002-static-first.md).

## Accessibility and performance

- Dark theme with tokens checked for WCAG AA contrast.
- Skip link, landmarks, `aria-current` on the active page, labelled progress bar, and status regions for empty states.
- Animations respect `prefers-reduced-motion`.
- Fonts are bundled locally (no request to a font CDN at build or run time).
