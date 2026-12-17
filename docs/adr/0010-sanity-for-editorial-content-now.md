# 0010. Sanity for editorial content now, read at build time

- Status: Superseded by [0011](0011-content-as-code.md)
- Date: 2026-12-16
- Supersedes the timing in [0005](0005-mdx-before-sanity.md); the rest of 0005 stands.

## Context

The maintainer wants to edit the profile, case studies and blog posts without a pull request, using the existing Sanity project PortfolioProject (`yyozgzxl`, dataset `production`). The site is a static export on Vercel Hobby with no server.

## Decision

- A standalone Studio lives in `studio/`. It is not embedded in the Next.js app. Editors sign in with their own Sanity account; the Studio holds no token.
- The site reads published documents once, at build time, with `@sanity/client` and no token. The project ID is read from `SANITY_PROJECT_ID` (a build variable, not `NEXT_PUBLIC_*`), so nothing about the CMS ships to the browser. Without it the site builds with empty states, which keeps CI, forks and local work independent of Sanity.
- Every response is checked against zod schemas (`web/src/sanity/schemas.ts`). A document that breaks the contract stops the build and names the field, instead of shipping a broken page. Links must be https (or mailto in rich text).
- Publishing reaches the site through a Sanity webhook that calls a Vercel deploy hook, which rebuilds the static site.
- Test results never live in Sanity.

`next-sanity` was not used: it requires `sanity` and `styled-components` as peers, and its live preview and Draft Mode need a server. The plain client and `@portabletext/react` cover a static site.

## Consequences

- The `production` dataset must be public, which suits content that is published on a public site anyway. Drafts stay private.
- Visual Editing and live preview are not available until the site has a server (phase 4 or later).
- A publish shows up after a rebuild, usually about a minute.
