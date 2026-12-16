# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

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
