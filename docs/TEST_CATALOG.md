# Test catalog

Every automated test in the repository, what it covers and where it runs. Keep this file in sync when you add, rename or remove a test.

Status values: **active** (runs in CI), **planned** (written in the roadmap, not yet implemented).

## Unit tests (Vitest)

| ID | File | What it checks | Status |
| --- | --- | --- | --- |
| U-001 | `web/src/lib/roadmap.test.ts` | The committed roadmap file is valid | active |
| U-002 | `web/src/lib/roadmap.test.ts` | Phase ids must be sequential | active |
| U-003 | `web/src/lib/roadmap.test.ts` | Only one phase can be in progress | active |
| U-004 | `web/src/lib/roadmap.test.ts` | Unknown statuses and invalid dates are rejected | active |
| U-005 | `web/src/lib/roadmap.test.ts` | Progress math and current phase | active |
| U-006 | `web/src/content/navigation.test.ts` | Navigation slugs are unique and URL-safe | active |
| U-007 | `web/src/content/navigation.test.ts` | Every section points at a phase that exists | active |
| U-008 | `web/src/content/navigation.test.ts` | Links match the static export's trailing slashes | active |

## End-to-end tests (Playwright)

Each spec runs in two projects: `chromium` (desktop) and `mobile` (Pixel 7 viewport).

| ID | File | Scenario | Status |
| --- | --- | --- | --- |
| E-001 | `tests/e2e/specs/navigation.spec.ts` | Landing page introduces the lab and links to the dashboard | active |
| E-002 | `tests/e2e/specs/navigation.spec.ts` | Landing page shows the real roadmap state | active |
| E-003 | `tests/e2e/specs/navigation.spec.ts` | Overview never shows sample metrics before real results exist | active |
| E-004 | `tests/e2e/specs/navigation.spec.ts` | Each of the 10 sections opens from the navigation, is marked current and shows an empty state with its phase | active |
| E-005 | `tests/e2e/specs/navigation.spec.ts` | Unknown pages return 404 with a helpful page | active |
| A-001 | `tests/e2e/specs/accessibility.spec.ts` | No serious or critical axe violations on 4 key pages (WCAG 2.1 AA tags) | active |
| A-002 | `tests/e2e/specs/accessibility.spec.ts` | Skip link is the first focusable element and moves to the content | active |
| V-001 | `tests/e2e/specs/visual.spec.ts` | Full-page screenshots of landing, overview and a section, attached to the report | active |

## Planned

| Area | Examples | Phase |
| --- | --- | --- |
| Monitors | Response schema, freshness and latency per data source | 2 |
| Test Theater | Recorded run renders video, trace link and steps | 3 |
| Run it yourself | Only allowlisted ids can be dispatched; rate limit responds correctly | 4 |
| API | Newman collection with contract tests against mocks | 5 |
| Selenium | Same scenarios as E-001 to E-004 in Selenium WebDriver | 5 |
| Performance | Lighthouse budgets, k6 smoke load | 6 |
