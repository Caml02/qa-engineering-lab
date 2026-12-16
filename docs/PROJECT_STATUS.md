# Project status

_Last updated: 2026-12-16_

**Current phase:** 3, Playwright suite and Test Theater.

## Done

- Phase 0: diagnosis and proposal approved.
- Phase 1: Next.js 16 static export in a pnpm workspace, dashboard shell with honest empty states, docs, licenses, community files and CI.
- Site live on Vercel (Hobby plan): https://qa-engineering-lab.vercel.app
- Phase 2: `@qa-lab/results` schema, four monitors with contract, freshness and latency assertions, the scheduled workflow, and the Live Monitors page and overview card. All four monitors passed against the real APIs on 2026-12-16.
- Site-wide: English and Spanish, light and dark themes, and a search box (Ctrl+K) in every top bar.
- Editable content: Sanity Studio in `studio/` and the Case studies and Blog pages. They show empty states until something is published in Sanity (see [SANITY.md](SANITY.md)).
- Phase 3 so far: Lab Shop (a demo store), a Playwright suite against it with page objects and steps, responsive checks of approved pages at three sizes, `@qa-lab/theater` (Playwright JSON report to Test Theater run), the Test Theater workflow and the Test runs page.

## Verified

| Check | Result | Where |
| --- | --- | --- |
| Lint | Pass | local, CI |
| Typecheck (4 packages) | Pass | local, CI |
| Unit tests | 101 passed (results 11, monitors 29, theater 10, studio 6, web 45) | local, CI |
| Build (static export) | Pass, 23 pages | local, CI, Vercel |
| Studio build | Pass | local, CI |
| E2E and accessibility (desktop and mobile) | See the latest CI run | CI only (browsers are installed in CI) |
| Monitors against the real APIs | Yes: first runs on 2026-12-16, all four monitors passed | GitHub Actions (Live Monitors workflow) |

## Known gaps

- Live Monitor results are read from the `data` branch on GitHub, which only works once the repository is public ([ADR 0007](adr/0007-monitor-data-on-a-branch.md)).
- GitHub Actions are referenced by version tag, not by commit SHA yet. Pinning by SHA is planned for phase 4.
- shadcn/ui components were written by hand following the shadcn conventions because the registry was not reachable from the build environment.
- Test Theater reads from the `data` branch too, so it also needs the repository to be public. Videos are served by raw.githubusercontent.com; a download link is offered next to each player.
- Spanish covers the interface and the Lab Shop. Monitor assertions, test titles and step names are shown as recorded, in English.
- Dependabot opens pull requests for GitHub Actions; its npm update job still fails and needs a look.

## Next

Check the first Test Theater recordings, then close phase 3 and plan phase 4 (Run it yourself), which needs the maintainer's approval before any hosted service is created.
