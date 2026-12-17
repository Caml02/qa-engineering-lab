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
| U-009 | `packages/results/src/index.test.ts` | Result schemas accept valid checks and reject bad status, ids and timestamps | active |
| U-010 | `packages/results/src/index.test.ts` | Percentiles, pass rate and snapshot building | active |
| U-011 | `packages/monitors/src/core.test.ts` | A check passes, fails on HTTP errors, non-JSON and slow responses, and records network errors and timeouts | active |
| U-012 | `packages/monitors/src/core.test.ts` | Requests send a generic user agent, no personal details | active |
| U-013 | `packages/monitors/src/monitors/monitors.test.ts` | USGS feed: contract, event count, feed freshness, event age | active |
| U-014 | `packages/monitors/src/monitors/monitors.test.ts` | USD/MXN: contract, base currency, plausible band, rate date | active |
| U-015 | `packages/monitors/src/monitors/monitors.test.ts` | Gold spot: contract, currency, availability, staleness, band, price age | active |
| U-016 | `packages/monitors/src/monitors/monitors.test.ts` | Pokémon TCG: contract, card id, price present, price age, Cardmarket then TCGplayer | active |
| U-017 | `packages/monitors/src/store.test.ts` | History is capped, refuses other monitors' checks and round-trips through disk | active |
| U-018 | `web/src/lib/monitors.test.ts` | The dashboard only shows a snapshot that matches the schema; formatting of values and times | active |
| U-019 | `web/src/lib/demo-shop.test.ts` | Lab Shop rules: search in both languages, stock and quantity limits, totals, QA10 coupon, free shipping from $50, checkout validation, order numbers | active |
| U-020 | `web/src/lib/search.test.ts` | Site search covers every section, has text in both languages, ignores accents and ranks title matches first | active |
| U-021 | `web/src/lib/theater.test.ts` | Test Theater files are only shown when they match the schema; file and trace links; failures listed first | active |
| U-022 | `packages/theater/src/convert.test.ts` | A Playwright JSON report becomes a Test Theater run: final attempt, nested steps, errors without terminal colors, console errors, artifact paths | active |
| U-023 | `packages/theater/src/publish.test.ts` | Publishing copies files, drops missing ones, keeps only the newest runs and recovers from a broken index | active |
| U-031 | `web/src/lib/demo-account.test.ts` | Lab Shop demo account: signs in ignoring email case and spaces, counts wrong passwords and locks after three, a malformed email or empty password is not a try, a sign-in clears earlier tries, stored state is read defensively | active |
| U-032 | `web/src/content/scenarios.test.ts` | The Lab page shows every visitor test once with steps, and `pnpm lab:run` offers the same ids and titles as the site | active |
| U-033 | `web/src/content/learn/learn.test.ts` | How a test works shows only code that is in the real sign-in test and page object; the walkthrough quiz, the QA practice and the level check questions have one right answer each, cover all six syllabus chapters and shuffle their options the same way every time; the level check draws the blueprint's mix without repeats, grades by chapter (65% passes) and keeps only valid saved results | active |
| U-034 | `web/src/content/learn/locators/locators.test.ts` | The locator practice reads the Playwright locators its challenges use, explains what it cannot read, numbers the practice page's elements in document order and has unique challenges and a 30-question review in three blocks of ten, with the right answer in varying places | active |
| U-035 | `web/src/content/tests/inventory.test.ts` | The dashboard's test inventory has the same ids and files as this catalog, every file exists, each end-to-end case's words are in its spec, the manual cases are complete in both languages, and each case's last result is read from the CI evidence (failed only when a failure is its own, no result when the run kept too few details) | active |
| U-024 | `web/src/lib/content/content.test.ts` | Case studies as code: the Markdown subset becomes rich-text blocks, only https and site links become links, every shipped case study loads in both languages, and a missing field, missing translation or bad folder name stops the build with the problem named | active |
| U-030 | `web/src/lib/runner.test.ts` | Run it yourself on the page offers the same eight tests as the function and the workflow, reads the function's status, explains each refusal, and finds the visitor's recording | active |
| U-029 | `runner/test/run.test.ts` | The Run it yourself function: off until its keys exist and never shows a secret; starts the workflow only with an approved test id after a valid human check from the lab's own site; one run at a time and six per hour; same list as the workflow and the Lab Shop spec | active |
| U-028 | `web/src/lib/ci.test.ts` | CI evidence loads only when it matches the schema; counts, short commit and the CI run link are formatted for the Reports and Activity pages; a run with a cancelled job and no failure reads as incomplete, not failed | active |
| U-027 | `packages/evidence/src/convert.test.ts` | Vitest and Playwright JSON reports become CI evidence: counts per package and per browser, failed test names with their file and the first line of their error, pass only when every job passed, UTC start times, newest runs kept | active |
| U-026 | `web/src/lib/theater.test.ts` | Overview numbers come only from recorded runs: pass rate with retries, tests executed, flaky tests and median duration; nothing before the first run | active |
| U-025 | `studio/schemaTypes/schema.test.ts` | The Studio content model (removed with the Studio, ADR 0011) | retired |

## Integration tests (Vitest)

Several parts working together, run with the unit tests in CI.

| ID | File | What it checks | Status |
| --- | --- | --- | --- |
| I-001 | `packages/evidence/src/cli.integration.test.ts` | The real evidence script, run as CI runs it, turns report files on disk into an index the dashboard's schema accepts, with each failure's file and reason and no machine paths; a report in the wrong format stops it before anything is written | active |
| I-002 | `web/src/lib/lab-shop.integration.test.ts` | Lab Shop's account, catalog, cart, coupon and checkout rules chained the way the store page chains them, through saved state: sign in, search, add, reload, coupon, shipping, checkout; the lock and the stock limit hold after a reload | active |

U-017 and U-023 are integration tests too (they write to disk); the dashboard counts them that way.

## End-to-end tests (Playwright)

Each spec runs in two projects: `chromium` (desktop) and `mobile` (Pixel 7 viewport).

| ID | File | Scenario | Status |
| --- | --- | --- | --- |
| E-001 | `tests/e2e/specs/navigation.spec.ts` | Landing page introduces the lab and links to the dashboard | active |
| E-002 | `tests/e2e/specs/navigation.spec.ts` | Landing page shows the real roadmap state | active |
| E-003 | `tests/e2e/specs/navigation.spec.ts` | Overview never shows sample metrics before real results exist | active |
| E-004 | `tests/e2e/specs/navigation.spec.ts` | Each section without data opens from the navigation, is marked current and shows an empty state with its phase; Live Monitors opens too | active |
| E-005 | `tests/e2e/specs/navigation.spec.ts` | Unknown pages return 404 with a helpful page | active |
| M-001 | `tests/e2e/specs/monitors.spec.ts` | Monitor cards show status, value, pass rate and source from the published file | active |
| M-002 | `tests/e2e/specs/monitors.spec.ts` | A failing assertion shows expected and actual values; an unreachable source says why | active |
| M-003 | `tests/e2e/specs/monitors.spec.ts` | Before the first run the page says there are no results | active |
| M-004 | `tests/e2e/specs/monitors.spec.ts` | A file that breaks the schema is refused, not shown | active |
| M-005 | `tests/e2e/specs/monitors.spec.ts` | The overview lists each monitor's latest status and links to the page | active |
| A-001 | `tests/e2e/specs/accessibility.spec.ts` | No serious or critical axe violations on 14 key pages in the light and dark themes (WCAG 2.1 AA tags), monitor cards and Lab Shop included | active |
| A-003 | `tests/e2e/specs/accessibility.spec.ts` | The Spanish version has no serious or critical axe violations | active |
| A-002 | `tests/e2e/specs/accessibility.spec.ts` | Skip link is the first focusable element and moves to the content | active |
| V-001 | `tests/e2e/specs/visual.spec.ts` | Full-page screenshots of landing, overview, a section, the monitors page (fixture) and Lab Shop, attached to the report | active |
| P-001 | `tests/e2e/specs/preferences.spec.ts` | The language button switches the site between English and Spanish and keeps the choice after a reload | active |
| P-002 | `tests/e2e/specs/preferences.spec.ts` | A browser set to Spanish opens the site in Spanish | active |
| P-003 | `tests/e2e/specs/preferences.spec.ts` | The theme follows the system, then the button, and keeps the choice after a reload | active |
| P-004 | `tests/e2e/specs/preferences.spec.ts` | Search finds a page and opens it; Ctrl+K opens it; no match is announced; Spanish words match without accents | active |
| S-001 | `tests/e2e/specs/shop.spec.ts` | Lab Shop search, empty result and category filter, with no console errors | active |
| S-002 | `tests/e2e/specs/shop.spec.ts` | A sold-out product cannot be added | active |
| S-003 | `tests/e2e/specs/shop.spec.ts` | The cart stops at the stock limit and survives a reload | active |
| S-004 | `tests/e2e/specs/shop.spec.ts` | Full order: totals, invalid and valid coupon, free-shipping threshold, checkout validation with focus on the first error, confirmation | active |
| S-005 | `tests/e2e/specs/shop.spec.ts` | Quantity menu updates the subtotal and the header count | active |
| S-006 | `tests/e2e/specs/shop.spec.ts` | Sign in with the demo account read from the page; the header shows the account after a reload; sign out | active |
| S-007 | `tests/e2e/specs/shop.spec.ts` | An incomplete email is caught; a wrong password is refused and says 2 tries are left | active |
| S-008 | `tests/e2e/specs/shop.spec.ts` | Three wrong passwords lock sign-in, the lock survives a reload, and after a reset the right password works | active |
| L-001 | `tests/e2e/specs/lab.spec.ts` | The Lab page lists all eight scenarios with steps, the local command and a by-hand link | active |
| L-002 | `tests/e2e/specs/lab.spec.ts` | Run on the site opens Run it yourself with that scenario picked | active |
| O-001 | `tests/e2e/specs/orientation.spec.ts` | The landing page explains the lab in plain words, defines four terms and links to the store, the runs and the scenarios | active |
| Q-001 | `tests/e2e/specs/learn.spec.ts` | How a test works shows the sign-in test line by line and its quiz checks an answer and keeps score | active |
| Q-002 | `tests/e2e/specs/learn.spec.ts` | QA practice filters by syllabus chapter, explains a wrong answer and starts over | active |
| Q-003 | `tests/e2e/specs/learn.spec.ts` | The level check draws 20 questions, counts answers, grades with a score per chapter, links a weak chapter to its practice, keeps the result in the browser and clears it | active |
| Q-004 | `tests/e2e/specs/learn.spec.ts` | A timed level check counts down from 30:00 and grades itself when time runs out | active |
| Q-005 | `tests/e2e/specs/locators.spec.ts` | The locator playground highlights matches on the page and in its HTML, reports an invalid XPath and a strict mode violation | active |
| Q-006 | `tests/e2e/specs/locators.spec.ts` | Every locator challenge shows a correct answer after a wrong try, and that answer solves it | active |
| Q-007 | `tests/e2e/specs/locators.spec.ts` | The locator review quiz explains a wrong answer and keeps score | active |
| O-002 | `tests/e2e/specs/orientation.spec.ts` | The dashboard overview points a first-time visitor to the scenarios, the runs and Lab Shop | active |
| R-001 | `tests/e2e/specs/responsive.spec.ts` | Each approved page at phone, tablet and desktop sizes: HTTP 200, title, one h1, nothing past the right edge, image alt text, menu or dashboard link visible, screenshot, no console errors | active |
| R-002 | `tests/e2e/specs/responsive.spec.ts` | The base URL guard only accepts localhost and this project's Vercel site, and page entries must be site paths | active |
| T-001 | `tests/e2e/specs/theater.spec.ts` | Test Theater opens on the newest run with the failing test first, its error and console errors | active |
| T-002 | `tests/e2e/specs/theater.spec.ts` | Each test links its video and opens its trace in Playwright Trace Viewer | active |
| T-003 | `tests/e2e/specs/theater.spec.ts` | Test Theater with a run open has no serious or critical axe violations | active |
| T-004 | `tests/e2e/specs/theater.spec.ts` | Before the first recording the page says there are no runs | active |
| T-005 | `tests/e2e/specs/theater.spec.ts` | The overview computes its metrics and latest run from the recorded runs and links to the recording | active |
| T-006 | `tests/e2e/specs/theater.spec.ts` | Test cases lists each test of the latest run with its result | active |
| T-007 | `tests/e2e/specs/ci.spec.ts` | Reports shows the newest run on main: commit link, job results, each suite's counts per package or browser, failed tests, the CI run link, no serious axe violations | active |
| Y-001 | `tests/e2e/specs/run-it-yourself.spec.ts` | While Run it yourself is off, it says so and offers the recordings and the local command for the picked test | active |
| Y-002 | `tests/e2e/specs/run-it-yourself.spec.ts` | Run it yourself sends only the chosen test id and a human-check token, then links to the recording marked as started by a visitor | active |
| Y-003 | `tests/e2e/specs/run-it-yourself.spec.ts` | A refusal is explained and links to the run already going | active |
| T-008 | `tests/e2e/specs/ci.spec.ts` | Activity lists each run on main, newest first, with its status and commit | active |
| C-001 | `tests/e2e/specs/content.spec.ts` | The landing page lists the case studies and opens the full write-up, with no console errors | active |
| C-002 | `tests/e2e/specs/content.spec.ts` | The write-up reads in Spanish and leads back to the case studies on the landing page | active |
| C-003 | `tests/e2e/specs/content.spec.ts` | The top bar, or the menu on phones, no longer links to case studies or a blog | active |
| D-001 | `tests/e2e/specs/tests.spec.ts` | The overview counts every test case by type, manual and automated, and shows the last CI run's counts with each failure's reason | active |
| D-002 | `tests/e2e/specs/tests.spec.ts` | The test inventory filters by type, shows each case's last result and why a failed one failed | active |
| D-003 | `tests/e2e/specs/tests.spec.ts` | Manual tests can be marked passed, failed or blocked, the tally survives a reload and can be cleared | active |

E2E tests never call outside services: `tests/e2e/specs/support.ts` answers the monitor results, Test Theater files and CI evidence with 404, answers Run it yourself as switched off and never loads Turnstile unless a test serves a synthetic fixture from `tests/e2e/fixtures/`. It also attaches the page's console errors to every test's report.

The Lab Shop specs use page objects in `tests/e2e/pages/shop.ts`. The responsive check only opens pages listed in `tests/e2e/approved-pages.json`, and `BASE_URL` is refused unless it is localhost or `qa-engineering-lab.vercel.app`.

## Test Theater recordings

`.github/workflows/theater.yml` runs `shop.spec.ts` in desktop Chromium with `tests/e2e/theater.config.ts` (video, trace and screenshots on for every test), then `@qa-lab/theater` publishes the run to `theater/` on the `data` branch. The five newest runs are kept. It runs daily, on demand and when the shop or its tests change.

## Scheduled monitors

Not tests of this repository's code, but real checks of outside APIs. They run in `.github/workflows/monitors.yml` every three hours and store their results on the `data` branch.

| ID | Monitor | Source | Assertions |
| --- | --- | --- | --- |
| MON-001 | `pokemon-tcg` | TCGdex | HTTP 200, JSON, under 3 s, card contract, requested card, price present, price under 7 days old |
| MON-002 | `usgs-earthquakes` | USGS | HTTP 200, JSON, under 3 s, GeoJSON contract, count matches metadata, feed under 30 min old, events from the past day |
| MON-003 | `gold-spot` | XAUS | HTTP 200, JSON, under 3 s, spot contract, USD, available, not stale, plausible band, price under 96 h old |
| MON-004 | `usd-mxn` | Frankfurter | HTTP 200, JSON, under 3 s, rates contract, base USD, plausible band, rate under 5 days old |

## Manual test cases

Written in `web/src/content/tests/manual-cases.ts` with their setup, steps and expected result, and shown on the dashboard's Manual tests page, where a visitor can mark each one. Each lists the automated tests that cover the same behavior.

| ID | Area | Case | Automated by |
| --- | --- | --- | --- |
| MT-001 | Lab Shop | Sign in to Lab Shop with the demo account | S-006 |
| MT-002 | Lab Shop | Three wrong passwords lock the sign-in | S-007, S-008 |
| MT-003 | Lab Shop | Search and filter the catalog | S-001 |
| MT-004 | Lab Shop | The cart stops at the stock limit | S-002, S-003 |
| MT-005 | Lab Shop | Coupon QA10 and free shipping | S-004 |
| MT-006 | Lab Shop | Checkout catches every empty or wrong field | S-004 |
| MT-007 | Whole site | Language and theme are remembered | P-001, P-003 |
| MT-008 | Whole site | Site search finds a page | P-004 |
| MT-009 | Whole site | The dashboard works with the keyboard alone | A-002 |
| MT-010 | Whole site | Pages fit a phone screen | R-001 |
| MT-011 | Learning | The level check grades and remembers a result | Q-003, Q-004 |
| MT-012 | Learning | The locator playground highlights matches | Q-005 |
| MT-013 | Dashboard | Run it yourself explains itself while it is off | Y-001 |

## Planned

| Area | Examples | Phase |
| --- | --- | --- |
| Run it yourself | Only allowlisted ids can be dispatched; rate limit responds correctly | 4 |
| API | Newman collection with contract tests against mocks | 5 |
| Selenium | Same scenarios as E-001 to E-004 in Selenium WebDriver | 5 |
| Performance | Lighthouse budgets, k6 smoke load | 6 |
