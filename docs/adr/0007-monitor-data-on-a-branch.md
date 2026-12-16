# 0007. Live Monitor results live on a `data` branch and are read by the browser

- Status: Accepted
- Date: 2026-12-16

## Context

Monitors run every three hours. The site is a static export hosted on Vercel's free plan. Committing results to `main` would trigger a deploy for every check and fill the history with bot commits. A database or serverless API would be a new hosted service, which needs the maintainer's approval.

## Decision

- The `Live Monitors` workflow commits results to an orphan `data` branch: one history file per monitor and a `latest.json` snapshot.
- The dashboard downloads `latest.json` from `raw.githubusercontent.com` when the page opens and validates it with `@qa-lab/results` before showing anything.
- The URL can be changed with `NEXT_PUBLIC_MONITOR_DATA_URL`, for forks.

## Consequences

- No new service, no extra deploys, $0.
- The raw file is only reachable while the repository is public. Until then the page shows "No monitor results yet".
- GitHub disables scheduled workflows after 60 days without repository activity; a push re-enables them.
- Visitors read a copy served by GitHub, not the providers' APIs, which respects their fair-use terms.

## Note (2026-12-16)

Vercel builds every branch it sees. The `data` branch has no `web/` folder, so each push failed with
"Root Directory does not exist". The workflow now also writes `web/vercel.json` on the data branch with
`git.deploymentEnabled.data = false`, so Vercel skips those commits.
