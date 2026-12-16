# 0002. Static first: GitHub Pages and GitHub Actions

- Status: Accepted
- Date: 2026-12-16

## Context

The lab must cost $0 to run, stay online without maintenance and still show real, verifiable results.

## Decision

- The Next.js app is exported as static files (`output: "export"`) and served by GitHub Pages.
- Tests and monitors run in GitHub Actions, which is free on standard runners for public repositories.
- Results are JSON files read at build time. A rebuild publishes new results.
- Cache Components and Partial Prefetching are disabled because static export does not support them.

## Consequences

- No server at request time: no cookies, Server Actions, rewrites or request-reading Route Handlers.
- Data is as fresh as the last build. Scheduled workflows rebuild the site.
- Scheduled workflows in public repositories are disabled after 60 days without activity, so monitors need a commit or a manual run at least that often.
- Features that need a server (running tests on demand, live streaming) use small, separate pieces added in later phases, each approved first.
