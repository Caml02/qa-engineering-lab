# Decisions

Architecture Decision Records (ADRs) explain why the project is built the way it is. Each one is short and never rewritten; a later ADR supersedes an earlier one.

| ADR | Title | Status |
| --- | --- | --- |
| [0001](adr/0001-record-decisions.md) | Record decisions as ADRs | Accepted |
| [0002](adr/0002-static-first.md) | Static first: GitHub Pages and GitHub Actions | Accepted |
| [0003](adr/0003-no-fake-data.md) | No fake data on the dashboard | Accepted |
| [0004](adr/0004-public-data-sources.md) | First public data sources for Live Monitors | Accepted |
| [0005](adr/0005-mdx-before-sanity.md) | MDX first, Sanity later and only for editorial content | Content part restored by 0011 |
| [0006](adr/0006-visitors-run-approved-tests.md) | Visitors run approved tests through CI, never arbitrary code | Accepted |
| [0007](adr/0007-monitor-data-on-a-branch.md) | Live Monitor results live on a `data` branch and are read by the browser | Accepted |
| [0008](adr/0008-host-on-vercel-hobby.md) | Host the site on Vercel's free Hobby plan | Accepted |
| [0009](adr/0009-recorded-runs-and-approved-pages.md) | Recorded runs on the data branch, and checks only on approved pages | Accepted |
| [0010](adr/0010-sanity-for-editorial-content-now.md) | Sanity for editorial content now, read at build time | Superseded by 0011 |
| [0011](adr/0011-content-as-code.md) | Content as code: case studies live in the repository | Accepted |

Template for a new ADR: copy the newest file, increase the number and fill in Context, Decision and Consequences.
