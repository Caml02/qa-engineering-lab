# 0008. Host the site on Vercel's free Hobby plan

- Status: Accepted
- Date: 2026-12-16

## Context

[ADR 0002](0002-static-first.md) planned GitHub Pages. Pages on GitHub Free needs a public repository, and the maintainer wanted to see changes online right away. The maintainer approved connecting the repository to their Vercel account on 2026-12-16.

## Decision

- The static export is deployed by Vercel's Git integration from `web/`: `main` goes to production, every pull request gets a preview URL.
- The project stays on the Hobby plan. No paid features (for example Password Protection) are enabled.
- The site remains a static export, so it can still move to GitHub Pages or any static host without code changes.

## Consequences

- $0. If the Hobby limits are reached, Vercel pauses the site instead of charging.
- Preview URLs ask for a Vercel login (Standard Protection); the production URL is public.
- The Pages workflow planned for phase 4 is only needed for per-commit test reports, not for the site itself.
