# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- The dashboard sidebar is grouped as Tests, Learn, Areas and Monitoring. Everything you can run, practise or check lives in the dashboard; the landing page only presents the lab.
- Test catalog ids: the practice and locator end-to-end tests are now Q-001 to Q-007, and the Run it yourself ones Y-001 to Y-003.

- The runner's own address (qa-lab-runner.vercel.app) now sends visitors to the site instead of showing a 404. Only `/api/run` lives there.
- While Run it yourself is off, its panel says so and offers the recorded runs and the `pnpm lab:run <id>` command for the picked test, instead of a disabled button.
- The landing hero describes the lab in plain words: a practice store, tests that use it like a shopper and a dashboard that shows every run.
- The top bar keeps only Dashboard and GitHub; Lab Shop is reached from the dashboard's new Scenarios page.
- The landing page presents the lab in numbered sections on a dark, technical layout: a hero with a terminal card of the commands the lab runs, what is inside, how a push becomes public evidence, the case studies, the stack and the roadmap.
- Content as code: case studies are Markdown and JSON files in the repository, shown as a section of the landing page (ADR 0011). The Sanity Studio, the Case studies list and the empty Blog are removed, and the top bar no longer links to them.

- Reports and Activity call a CI run with a cancelled job and no failure Incomplete instead of Failed, since a newer push usually replaced it.

### Added

- Test inventory: a dashboard page that lists all 109 test cases (96 automated, 13 manual) by type (unit, integration, end-to-end, API, accessibility, visual, responsive, manual), each with its file and its result in the last CI run, filterable by type and by what failed. A unit test keeps it in step with the test catalog and the spec files.
- The overview shows how many tests the app has, automated and manual, by type, next to the last CI run: how many cases passed and failed, and for each failure the test, its file and why it failed.
- Manual tests: 13 written cases with what to set up, the steps and the expected result, which visitors can mark passed, failed or blocked; the tally stays in the browser.
- Integration tests: the evidence command run end to end on real report files, and a full Lab Shop order (sign-in, cart, coupon, shipping, stock) across page reloads.
- CI evidence now records, for each failed test, its file and the first line of its error.

- How a test works: a dashboard page that reads the sign-in test one line at a time next to what it does on screen and why, with a four-question quiz. A unit test keeps every line shown in step with the real test files.
- QA practice: original multiple-choice questions on the six chapters of the ISTQB Foundation Level syllabus, filtered by chapter, each answer explained. Not official exam questions.
- Locator practice: a small practice page where CSS selectors, XPath expressions and Playwright locators (getByRole, getByLabel, getByTestId, getByText, filter, nth and more) light up what they match as you type, explain strict mode violations, 18 challenges that show a correct answer and why after each try, and a 30-question review in three blocks (basics; Shadow DOM, iframes, filters and selectors; pseudo-classes, exact matches, stable tests and advanced XPath).
- QA level check: a graded 20-question exam drawn from 44 questions (20 of them only in the exam), with the real exam's mix of chapters and its 65% pass mark, an optional 30-minute timer, a score per chapter, links to practise the weak chapters, the missed questions explained and the last 10 results kept in the browser.
- `pnpm lab:run <id> --debug` opens the Playwright Inspector to step through a test, and `docs/LEARN_AUTOMATION.md` (Spanish in `docs/es/`) explains how to read a test, its trace and its failures.
- First-visit guidance: an "In plain words" section on the landing page with three steps, four everyday definitions (end-to-end test, trace, monitor, CI) and links to the store, the runs and the scenarios, and a "New here?" card at the top of the dashboard overview.
- Scenarios: a dashboard page under Lab that shows every Lab Shop test with what it proves and its steps, and three ways to run it: by hand, on the site (Run it yourself, with that test picked) or locally with `pnpm lab:run <id>`, which records it in a visible browser.
- Lab Shop sign-in with a demo account printed on the page, a wrong-password message with the tries left and a lock after three wrong passwords, plus three end-to-end tests for it that visitors can also start.
- Run it yourself: visitors pick one of five Lab Shop tests on the Test runs page and watch GitHub Actions record it. A Vercel Function (`runner/`) checks a Turnstile token and an hourly limit and starts the Visitor run workflow; it stays off until the maintainer adds its keys.
- CI evidence: after every push to `main`, the CI workflow publishes its unit and end-to-end results to the `data` branch (`@qa-lab/evidence`), and the Reports and Activity pages show them, failures included.
- Overview metrics (pass rate, tests executed, flaky tests, median duration) and its Test Theater card now come from the recorded runs; Test cases lists each test with its latest result.
- Test Theater recordings are slowed down (250 ms per action, 1280×720) so each click can be followed.
- Lab Shop, a demo store under `/demo` (search, categories, cart, QA10 coupon, free shipping from $50, checkout validation) for the end-to-end suite.
- English and Spanish across the site, light and dark themes, and site search (Ctrl+K, ⌘K or /) in every top bar.
- Playwright suite for Lab Shop with page objects, `test.step` blocks and console error capture.
- Responsive checks of approved pages at phone, tablet and desktop sizes, with a guard that only allows this project's own hosts.
- `@qa-lab/theater`: converts a Playwright JSON report into a Test Theater run and publishes it with its videos, traces and screenshots.
- Test Theater workflow and the Test runs page: watch each test's video, follow its steps, read errors and console errors, open the trace.
- axe checks in both themes and in Spanish.
- Case studies (`/work/`) and Blog (`/blog/`) pages, a shared top bar with a menu on phones, and both pages in search.
- `@qa-lab/results`: one Zod schema for monitor checks and, from phase 3, test case results.
- `@qa-lab/monitors`: Live Monitors for TCGdex card prices, USGS earthquakes, XAUS gold and Frankfurter USD/MXN, each with contract, freshness and latency assertions.
- Scheduled `Live Monitors` workflow that stores results on the `data` branch.
- Live Monitors page and overview card that read the published results and refuse files that break the schema.
- Site deployed to Vercel (Hobby plan).

- Next.js 16 app in a pnpm workspace, exported as a static site.
- Dashboard shell with QA navigation, mobile menu, metric cards, roadmap card and honest empty states.
- Landing page with reduced-motion support.
- Vitest unit tests for the roadmap and navigation.
- Playwright E2E, accessibility (axe-core) and screenshot specs for desktop and mobile.
- Documentation: architecture, testing strategy, test catalog, roadmap, project status and ADRs 0001 to 0006.
- MIT license for code, CC BY 4.0 for docs, code of conduct, security policy, contributing guide, issue and PR templates.
- CI workflow with lint, typecheck, unit tests, build and E2E; Dependabot.
