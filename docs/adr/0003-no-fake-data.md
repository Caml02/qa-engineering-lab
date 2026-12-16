# 0003. No fake data on the dashboard

- Status: Accepted
- Date: 2026-12-16

## Context

A QA dashboard full of invented numbers would undermine the whole point of the project: showing real quality evidence.

## Decision

- Every number on the dashboard comes from a stored result file produced by a real run.
- Where no result exists, the page shows an empty state that says which phase brings the data.
- Example data used for development or tests is never rendered on the public site. If example data must ever be shown, it carries a clear "Example" label.

## Consequences

Early phases look sparse. That is intentional and documented. E2E test E-003 checks that the overview shows no metric values before results exist.
