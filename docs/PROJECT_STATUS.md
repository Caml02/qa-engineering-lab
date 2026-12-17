# Project status

_Last updated: 2026-12-17_

**Current phase:** 4, CI evidence and Run it yourself.

## Done

- Phase 0: diagnosis and proposal approved.
- Phase 1: Next.js 16 static export in a pnpm workspace, dashboard shell with honest empty states, docs, licenses, community files and CI.
- Site live on Vercel (Hobby plan): https://qa-engineering-lab.vercel.app
- Phase 2: `@qa-lab/results` schema, four monitors with contract, freshness and latency assertions, the scheduled workflow, and the Live Monitors page and overview card. All four monitors passed against the real APIs on 2026-12-16.
- Site-wide: English and Spanish, light and dark themes, and a search box (Ctrl+K) in every top bar.
- Scenarios: the dashboard's Lab section lists the eight Lab Shop tests (search, stock, checkout and the new demo sign-in, wrong password and lockout) with their steps; each runs by hand, on the site through Run it yourself, or locally with `pnpm lab:run <id>`.
- Content as code: case studies are files in `web/src/content/case-studies`, shown as a section of the landing page and at `/work/<slug>/` (ADR 0011). The first one, about this lab, is published. Sanity and the Studio were removed.
- Phase 3: Lab Shop (a demo store), a Playwright suite against it with page objects and steps, responsive checks of approved pages at three sizes, `@qa-lab/theater` (Playwright JSON report to Test Theater run), the Test Theater workflow, the Test runs page, and the Overview and Test cases pages built from the recorded runs. The first recorded run (2026-12-16) passed 5 of 5.
- The repository is public, so the site reads Live Monitor results and Test Theater recordings from the `data` branch.
- Phase 4, first part: the CI workflow publishes each run on `main` (job results, unit counts per package, end-to-end counts per browser, failed tests) to `ci/` on the `data` branch with `@qa-lab/evidence`; the Reports and Activity pages read it.
- Phase 4, Run it yourself: the panel on the Test runs page, the `qa-lab-runner` function on Vercel (Hobby) and the Visitor run workflow. Until its keys are added it says so and offers the recordings and the local command ([RUN_IT_YOURSELF.md](RUN_IT_YOURSELF.md)).
- Phase 4, learning: a plain-words section on the landing page, a "New here?" card on the overview, How a test works (the sign-in test line by line with a quiz), QA practice (ISTQB Foundation Level practice questions), locator practice (CSS, XPath and Playwright locators on a live practice page, with challenges), the QA level check (a graded exam with a score per chapter and progress kept in the browser) and [LEARN_AUTOMATION.md](LEARN_AUTOMATION.md).

## Verified

| Check | Result | Where |
| --- | --- | --- |
| Lint | Pass | local, CI |
| Typecheck (all packages) | Pass | local, CI |
| Unit tests | 149 passed (results 11, monitors 29, theater 10, evidence 9, runner 6, web 84), 5 of them integration tests | local, CI |
| Build (static export) | Pass, 28 pages | local, CI, Vercel |
| E2E and accessibility (desktop and mobile) | See the latest CI run | CI only (browsers are installed in CI) |
| Monitors against the real APIs | Yes: first runs on 2026-12-16, all four monitors passed | GitHub Actions (Live Monitors workflow) |

## Known gaps

- GitHub Actions are referenced by version tag, not by commit SHA yet. Pinning by SHA is planned for phase 4.
- shadcn/ui components were written by hand following the shadcn conventions because the registry was not reachable from the build environment.
- Test Theater videos are served by raw.githubusercontent.com; a download link is offered next to each player.
- Spanish covers the interface and the Lab Shop. Monitor assertions, test titles and step names are shown as recorded, in English.
- The workflows that write to the `data` branch share one concurrency group. GitHub keeps only one waiting job per group, so if three writes queue at once the oldest waiting one is cancelled and that update is skipped until its next run.
- Dependabot opens pull requests for GitHub Actions; its npm update job still fails and needs a look.

## Next

Phase 4: switch Run it yourself on (Turnstile keys and a GitHub token in the `qa-lab-runner` project, see [RUN_IT_YOURSELF.md](RUN_IT_YOURSELF.md)) and watch the first visitor run; then pin GitHub Actions by commit SHA.
