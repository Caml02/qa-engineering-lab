# 0006. Visitors run approved tests through CI, never arbitrary code

- Status: Accepted
- Date: 2026-12-16

## Context

Recruiters and learners want to see Playwright and Selenium working, ideally by starting a test themselves. Exposing a terminal or a code runner to the public would be unsafe.

## Decision

- Phase 3: replay recorded runs (video, trace, steps, logs).
- Phase 4: a "Run it yourself" button dispatches one fixed workflow with a test id from an allowlist. A small serverless function checks a human-verification token and a global rate limit and holds a token scoped to this repository's Actions only.
- Phase 9: live streaming from a containerized runner with a closed catalog and a queue.
- There is never a free-form input that becomes a command, and the terminal view is read-only.

## Consequences

Visitors can watch real runs safely. Any hosted piece is created only with the maintainer's approval.
