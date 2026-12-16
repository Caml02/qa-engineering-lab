# Project status

_Last updated: 2026-12-16_

**Current phase:** 2, Results model and Live Monitors.

## Done

- Phase 0: diagnosis and proposal approved.
- Phase 1: Next.js 16 static export in a pnpm workspace, dashboard shell with honest empty states, docs, licenses, community files and CI.
- Site live on Vercel (Hobby plan): https://qa-engineering-lab.vercel.app
- Phase 2 so far: `@qa-lab/results` schema, four monitors with contract, freshness and latency assertions, the scheduled workflow, and the Live Monitors page and overview card.

## Verified

| Check | Result | Where |
| --- | --- | --- |
| Lint | Pass | local, CI |
| Typecheck (4 packages) | Pass | local, CI |
| Unit tests | 59 passed (results 11, monitors 29, web 19) | local, CI |
| Build (static export) | Pass, 15 pages | local, CI, Vercel |
| E2E and accessibility (desktop and mobile) | See the latest CI run | CI only (browsers are installed in CI) |
| Monitors against the real APIs | Yes: first runs on 2026-12-16, all four monitors passed | GitHub Actions (Live Monitors workflow) |

## Known gaps

- Live Monitor results are read from the `data` branch on GitHub, which only works once the repository is public ([ADR 0007](adr/0007-monitor-data-on-a-branch.md)).
- GitHub Actions are referenced by version tag, not by commit SHA yet. Pinning by SHA is planned for phase 4.
- shadcn/ui components were written by hand following the shadcn conventions because the registry was not reachable from the build environment.
- Light theme is not implemented. The site is dark only.
- Dependabot opens pull requests for GitHub Actions; its npm update job still fails and needs a look.

## Next

Finish phase 2 with the first real monitor runs, then phase 3: the Playwright suite and the Test Theater.
