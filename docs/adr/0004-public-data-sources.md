# 0004. First public data sources for Live Monitors

- Status: Accepted
- Date: 2026-12-16

## Context

Monitors should be interesting to visitors, free, usable without secrets where possible and respectful of each provider's terms.

## Decision

The first monitors use:

| Monitor | Source | Key needed | Notes |
| --- | --- | --- | --- |
| Pokémon TCG card prices | TCGdex | No | Prices are refreshed by the provider daily to hourly |
| Earthquakes | USGS earthquake feeds | No | Feeds update every minute |
| Gold spot price | XAUS | No | Indicative prices only; attribution required |
| USD/MXN | Frankfurter | No | Reference rates, not trading prices |

Open-Meteo (non-commercial use) and Scryfall are left as good first contributions.

## Consequences

- Monitors poll gently (minutes to hours, never seconds) and cache results.
- Prices are shown as reference data with their source and timestamp, never as trading advice.
- CI tests never call these APIs; they use recorded fixtures. Only the scheduled monitors call them.
