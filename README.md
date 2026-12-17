# QA Engineering Lab

**Watch real tests run. Read real evidence.**

An open-source QA Engineering lab: Playwright end-to-end tests, API checks, synthetic monitors and CI evidence, published as a public dashboard. It is built in the open as a portfolio and as a learning resource for the QA community.

> [!NOTE]
> The project is in **phase 4 (CI evidence and Run it yourself)**. The site is live at https://qa-engineering-lab.vercel.app in English and Spanish, with light and dark themes, and shows real Live Monitor checks and recorded Playwright runs. Pages whose results do not exist yet say so. See [Project status](docs/PROJECT_STATUS.md).
>
> Leer en español: [docs/es/README.md](docs/es/README.md)

## What you will be able to do

| Capability | What it means | Phase |
| --- | --- | --- |
| Test Theater | Replay recorded Playwright runs: browser video, trace, each step and its logs, linked to the commit | 3 |
| Run it yourself | Start an approved test from the dashboard and watch the run finish in CI | 4 |
| Live Monitors | Scheduled checks against public APIs: Pokémon TCG prices, USGS earthquakes, gold and USD/MXN | 2 |
| Playwright vs Selenium | The same scenarios in both tools, compared on real runs | 5 |
| Accessibility and performance | axe-core, Lighthouse CI and k6 against this project's own app | 6 |

## Principles

- **No fake data.** Every number comes from a stored test result. Until one exists, the page says so and names the phase that brings it.
- **Static first, $0 hosting.** The dashboard is a static export on Vercel's free Hobby plan and can move to any static host. Results are produced by GitHub Actions.
- **Safe by design.** Visitors can only start tests from a fixed, approved catalog. There is no arbitrary execution and no real terminal.
- **Two layers of testing.** Deterministic tests use mocks and never depend on third parties. Synthetic monitors hit real APIs on a schedule and report "degraded" instead of breaking CI.

## Tech stack

Next.js 16 (App Router, static export) · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui conventions on Radix primitives · Lucide icons · Motion · Zod · Vitest · Playwright with axe-core · GitHub Actions. Planned: Postman/Newman, Selenium, Lighthouse CI, k6, Docker.

## Run it locally

Requirements: Node.js 20.9 or newer (22 recommended, see `.nvmrc`) and pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm dev                 # http://localhost:3000
pnpm check               # lint, typecheck, unit tests and build
pnpm --filter e2e exec playwright install --with-deps chromium
pnpm test:e2e            # E2E against the static export (run pnpm build first)
pnpm --filter e2e report # open the HTML report
pnpm monitors --out tmp/monitors # run the Live Monitors once against the real APIs
pnpm lab:run             # list the Lab Shop scenarios; pnpm lab:run sign-in runs one in a visible browser
pnpm lab:run sign-in --debug  # step through a test line by line (see docs/LEARN_AUTOMATION.md)
```

## Repository layout

```
web/                Next.js app (dashboard and landing page)
packages/results/   @qa-lab/results: one schema for every stored result
packages/monitors/  @qa-lab/monitors: scheduled checks against public APIs
tests/e2e/          Playwright specs against the static export
docs/               Architecture, strategy, decisions (ADRs), roadmap and status
.github/            CI and monitor workflows, issue and PR templates, Dependabot
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Testing strategy](docs/TESTING_STRATEGY.md) and [test catalog](docs/TEST_CATALOG.md)
- [Roadmap](docs/ROADMAP.md) and [project status](docs/PROJECT_STATUS.md)
- [Decisions (ADRs)](docs/DECISIONS.md)
- [Contributing](CONTRIBUTING.md), [security policy](SECURITY.md), [code of conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)

## License

Code: [MIT](LICENSE). Documentation: [CC BY 4.0](docs/LICENSE.md).

Built by Cristian Morales.
