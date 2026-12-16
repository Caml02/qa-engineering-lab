# @qa-lab/results

One schema for every result the lab stores, written with [zod](https://zod.dev).

- `MonitorCheck`: one run of a Live Monitor (phase 2).
- `TestCaseResult`: one Playwright test result (reserved for phase 3).
- `MonitorHistory` and `MonitorsSnapshot`: the files the monitors workflow writes to the `data` branch and the dashboard reads.

Every file that leaves CI is validated against these schemas before it is written, and again in the browser before it is shown.
