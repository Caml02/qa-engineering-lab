# 0009. Recorded runs on the data branch, and checks only on approved pages

- Status: Accepted
- Date: 2026-12-16

## Context

Test Theater needs each run's video, trace and screenshots somewhere the static site can read them, without a paid store. Visitors also asked to see Playwright check a page for responsiveness, which invites "check any URL".

## Decision

The Test Theater workflow records `shop.spec.ts` with video, trace and screenshots on, converts the Playwright JSON report with `@qa-lab/theater`, and publishes it under `theater/` on the `data` branch. Only the five newest runs are kept, and the branch is squashed to one commit on every publish so old videos do not grow the repository. The monitor and Theater workflows share one concurrency group so they never push the branch at the same time.

Responsive checks open only the pages in `tests/e2e/approved-pages.json`, and only on localhost or this project's Vercel site. Free-form URLs are refused before a browser starts. A form that lets anyone point a browser at any address could be used to reach internal addresses (SSRF), to spend this repository's Actions minutes, or to scan other people's sites.

## Consequences

The site reads Theater runs from raw.githubusercontent.com, so they only show once the repository is public. History older than five runs is lost on purpose. Adding a page to the responsive check is a reviewed change to one JSON file.
