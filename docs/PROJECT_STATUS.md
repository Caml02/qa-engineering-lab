# Project status

_Last updated: 2026-12-16_

**Current phase:** 1, Foundation.

## Done

- Phase 0: diagnosis and proposal approved.
- Next.js 16 app created with `create-next-app`, configured as a static export.
- pnpm workspace with `web/` and `tests/e2e/`.
- Dashboard shell: sidebar with QA navigation, mobile menu, breadcrumb, metric cards, roadmap card and empty states.
- Landing page with reduced-motion support.
- 12 Vitest unit tests.
- Playwright navigation, accessibility and screenshot specs (desktop and mobile).
- Documentation, licenses (MIT and CC BY 4.0), community files and CI.

## Verified

| Check | Result | Where |
| --- | --- | --- |
| Lint | Pass | local, CI |
| Typecheck | Pass | local, CI |
| Unit tests | 12 passed | local, CI |
| Build (static export) | Pass, 15 pages | local, CI |
| E2E and accessibility (desktop and mobile) | Pass | CI only (browsers are installed in CI) |

## Known gaps

- GitHub Actions are referenced by version tag, not by commit SHA yet. Dependabot will keep them current; pinning by SHA is planned for phase 4.
- shadcn/ui components were written by hand following the shadcn conventions because the registry was not reachable from the build environment. `components.json` lets the shadcn CLI add more components later.
- Light theme is not implemented. The site is dark only.
- The site is not published yet: GitHub Pages needs the repository to be public (planned for phase 4).
- Dependabot opens pull requests for GitHub Actions; its npm update job still fails and needs a look.

## Next

Phase 2: results schema and the first Live Monitors.
