# Contributing

Thanks for your interest! This lab is meant to be a place where QA engineers learn by doing. Contributions of any size are welcome: a new monitor, a test, a docs fix or a bug report.

## Before you start

- Read the [code of conduct](CODE_OF_CONDUCT.md).
- Check [open issues](../../issues). Issues labelled `good first issue` are small and well described.
- For larger changes, open an issue first so we can agree on the approach.

## Set up

```bash
corepack enable
pnpm install
pnpm dev
```

## Make a change

1. Create a branch from `main`: `feat/short-description`, `fix/...`, `docs/...` or `test/...`.
2. Keep pull requests small and focused on one thing.
3. Add or update tests. Update [`docs/TEST_CATALOG.md`](docs/TEST_CATALOG.md) when you add a test.
4. Run the full check before you push:

   ```bash
   pnpm check
   pnpm --filter e2e exec playwright install --with-deps chromium
   pnpm test:e2e
   ```

5. Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) style, for example `feat(monitors): add Open-Meteo monitor` or `test(e2e): cover the mobile menu`.

## Project rules

- **No fake data.** Never render invented numbers on the dashboard. Use an empty state instead ([ADR 0003](docs/adr/0003-no-fake-data.md)).
- **No secrets in the repository.** Use environment variables and document them in `.env.example`.
- **Justify new dependencies** in the pull request description.
- **Respect third parties.** Follow each API's terms, rate limits and attribution rules. Never run security or load tests against systems this project does not own.
- **Tests wait for state, not time.** No fixed sleeps in tests.

## Good first contributions

- A monitor for Open-Meteo or Scryfall (phase 2 shape, see [ADR 0004](docs/adr/0004-public-data-sources.md)).
- Translating a guide in `docs/` to Spanish under `docs/es/`.
- An E2E test for a path that is not covered yet.
