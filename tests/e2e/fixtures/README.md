# Test fixtures

Synthetic inputs for the end-to-end tests. They are shaped like the real files so the
dashboard can be tested without calling outside services, as `docs/adr/0004-public-data-sources.md`
requires. They are never published and never shown on the live site.

- `monitors-snapshot.json`: a Live Monitors snapshot.
- `theater/index.json` and `theater/run.json`: a Test Theater index with two runs and one run
  with a passing and a failing test. The video, trace and screenshot files they name do not
  exist; the tests check the links, not the media.
- `ci/index.json`: CI evidence with two runs on main; the newest one failed one e2e test and keeps its file and reason.
