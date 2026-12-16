# Roadmap

Each phase ends with the same acceptance checks: it compiles, lint and typecheck pass, tests pass, the pages were checked visually on desktop and mobile, accessibility and security were reviewed, docs are updated and the setup is reproducible from the README.

The live status of each phase is in [`web/src/content/roadmap.json`](../web/src/content/roadmap.json), which the site reads at build time.

| Phase | Title | Highlights |
| --- | --- | --- |
| 0 | Diagnosis and proposal | Tool audit, architecture, costs, risks. Approved. |
| 1 | Foundation | Monorepo, Next.js app, dashboard shell with honest empty states, docs, licenses, CI. |
| 2 | Results model and Live Monitors | `packages/qa-results` schema; monitors for Pokémon TCG prices (TCGdex), USGS earthquakes, gold (XAUS) and USD/MXN (Frankfurter), with history on a `data` branch. |
| 3 | Playwright suite and Test Theater | A real suite against a demo app in this repo. Recorded runs replayed in the dashboard: video, trace viewer, step list and real logs, each labelled with date and commit. |
| 4 | CI evidence and Run it yourself | Reports published to GitHub Pages per commit. Visitors start an approved test from a fixed catalog and follow the CI run step by step until its video and trace appear. |
| 5 | API testing and Selenium side by side | Newman contract tests with mocks; the same UI scenarios in Selenium WebDriver, with real durations and results compared to Playwright. |
| 6 | Accessibility and performance | axe-core across all pages, Lighthouse CI budgets, k6 load tests on this project's own app. |
| 7 | Bugs and traceability | Bug reports linked to failing tests, requirements and fixes. |
| 8 | Security testing | CodeQL, dependency review, secret scanning and an OWASP ZAP baseline against this project's own build only. |
| 9 | Docker, VPS and live runner | Containerized runner that streams a run as it happens (logs and browser screencast), with a closed catalog, a queue, rate limits and Telegram alerts. |
| 10 | Docs and CMS | Guides in MDX; Sanity for editorial content only. |
| 11 | Docs assistant | An assistant that answers questions from the lab's own documentation. |
| 12 | Hardening and v1.0 | Security review, performance pass, stable release. |

## How visitors see tests in action

1. **Replay (phase 3).** Recorded runs with the browser video and the Playwright trace, so anyone can step through what the test did.
2. **Run it yourself (phase 4).** A button starts an approved test in GitHub Actions. The page follows the run until its evidence is ready.
3. **Compare (phase 5).** Playwright and Selenium run the same scenarios; the dashboard shows both results side by side.
4. **Watch live (phase 9).** A runner on a small VPS streams the run as it happens.

None of these give visitors a terminal or let them run their own code.

## Needs the maintainer's approval before it starts

- Creating any hosted service, even on a free plan (for example a serverless function for "Run it yourself").
- Renting a VPS or registering a domain.
- Any paid plan or usage beyond free tiers.
