## The goal

I wanted a portfolio that shows how I work as a QA engineer, not just a list of tools. Every number on the dashboard comes from a real run, and a section with no data yet says so instead of showing placeholders.

## What's inside

- **Live Monitors:** four scheduled checks in GitHub Actions against public APIs: USGS earthquakes, the USD/MXN rate from Frankfurter, the gold spot price from XAUS and Pokémon TCG prices from TCGdex. Each one checks the response contract, how fresh the data is and how long the API takes to answer.
- **Lab Shop:** a small demo store built to be tested, with search, categories, stock limits, coupons and a checkout.
- **Test Theater:** a Playwright suite with page objects runs against Lab Shop in GitHub Actions. Each run is published with its video, trace and screenshots, so anyone can replay what the test did, including any failures.
- **Responsive and accessibility checks:** approved pages are checked at mobile, tablet and desktop sizes, and axe runs in English and Spanish, in light and dark themes.

## How quality is checked

Every change goes through lint, type checking, unit tests, a production build and the end-to-end suite in CI before it reaches the live site on Vercel. Results files are validated against zod schemas, so a file that breaks the contract is refused instead of shown. This case study is a file in the repository too, checked the same way at build time.

## Decisions worth noting

The site is a static export, so there is no server to attack or pay for. The URL checks only run against an allowlist of pages I approved, never an arbitrary URL, so the lab can't be used to scan other people's sites or burn CI minutes. Each decision is recorded as an ADR in the repository.

## What's next

The runner that lets a visitor start one of the approved tests is built, behind Cloudflare Turnstile and a rate limit. Next comes a demo login in Lab Shop with scenarios anyone can run from the site or locally with one command.
