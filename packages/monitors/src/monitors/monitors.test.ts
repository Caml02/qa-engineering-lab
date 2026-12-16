import { describe, expect, it } from "vitest";
import type { MonitorDefinition } from "../core.ts";
import { NOW, frankfurterBody, hoursAgo, tcgdexBody, usgsBody, xausBody } from "../test-helpers.ts";
import { usdMxn } from "./frankfurter.ts";
import { monitors } from "./index.ts";
import { pokemonTcg } from "./tcgdex.ts";
import { usgsEarthquakes } from "./usgs.ts";
import { goldSpot } from "./xaus.ts";

function evaluate(definition: MonitorDefinition, body: unknown) {
  return definition.evaluate({ status: 200, contentType: "application/json", body }, NOW);
}

function failed(definition: MonitorDefinition, body: unknown) {
  return evaluate(definition, body)
    .assertions.filter((a) => !a.passed)
    .map((a) => a.name);
}

describe("monitor registry", () => {
  it("has unique ids and https endpoints", () => {
    const ids = monitors.map((m) => m.info.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const monitor of monitors) expect(monitor.info.endpoint).toMatch(/^https:\/\//);
  });
});

describe("USGS earthquakes", () => {
  it("passes a fresh, consistent feed and reports the strongest event", () => {
    const result = evaluate(usgsEarthquakes, usgsBody());
    expect(result.assertions.every((a) => a.passed)).toBe(true);
    expect(result.observation).toMatchObject({ value: 2, unit: "events", detail: "Strongest: M5.6, Test place 1" });
  });

  it("flags a stale feed, a wrong count and old events", () => {
    expect(failed(usgsEarthquakes, usgsBody({ generated: hoursAgo(3) }))).toEqual(["Feed was generated recently"]);
    expect(failed(usgsEarthquakes, usgsBody({ count: 5 }))).toEqual(["Event count matches the metadata"]);
    expect(failed(usgsEarthquakes, usgsBody({ times: [hoursAgo(30)] }))).toEqual(["Every event is from the past day"]);
  });

  it("handles a quiet day with no events", () => {
    const result = evaluate(usgsEarthquakes, usgsBody({ times: [] }));
    expect(result.assertions.every((a) => a.passed)).toBe(true);
    expect(result.observation?.value).toBe(0);
  });

  it("fails the contract check on an unexpected shape", () => {
    expect(failed(usgsEarthquakes, { type: "Feature" })).toEqual(["Matches the GeoJSON feed contract"]);
  });
});

describe("USD/MXN", () => {
  it("passes a recent, plausible rate without inventing a time", () => {
    const result = evaluate(usdMxn, frankfurterBody());
    expect(result.assertions.every((a) => a.passed)).toBe(true);
    expect(result.observation).toMatchObject({ value: 18.5, asOf: null, detail: "Reference rate for 2026-03-09" });
  });

  it("flags a wrong base, an implausible rate and an old date", () => {
    expect(failed(usdMxn, frankfurterBody({ base: "EUR" }))).toEqual(["Base currency is USD"]);
    expect(failed(usdMxn, frankfurterBody({ mxn: 1.85 }))).toEqual(["Rate is within a plausible band"]);
    expect(failed(usdMxn, frankfurterBody({ date: "2026-02-20" }))).toEqual(["Rate date is recent"]);
  });

  it("fails the contract check when MXN is missing", () => {
    expect(failed(usdMxn, { amount: 1, base: "USD", date: "2026-03-09", rates: {} })).toEqual(["Matches the latest-rates contract"]);
  });
});

describe("gold spot price", () => {
  it("passes a fresh price", () => {
    const result = evaluate(goldSpot, xausBody());
    expect(result.assertions.every((a) => a.passed)).toBe(true);
    expect(result.observation).toMatchObject({ value: 3000, unit: "USD/oz", link: "https://xaus.com/" });
  });

  it("flags stale, unavailable, old or implausible prices", () => {
    expect(failed(goldSpot, xausBody({ stale: true }))).toEqual(["Feed is not marked stale"]);
    expect(failed(goldSpot, xausBody({ status: "unavailable" }))).toEqual(["Source reports data as available"]);
    expect(failed(goldSpot, xausBody({ asOf: hoursAgo(120) }))).toEqual(["Price is recent"]);
    expect(failed(goldSpot, xausBody({ price: 3 }))).toEqual(["Price is within a plausible band"]);
    expect(failed(goldSpot, xausBody({ currency: "EUR" }))).toEqual(["Price is quoted in USD per troy ounce"]);
  });
});

describe("Pokémon TCG prices", () => {
  it("prefers the Cardmarket trend price", () => {
    const result = evaluate(pokemonTcg, tcgdexBody());
    expect(result.assertions.every((a) => a.passed)).toBe(true);
    expect(result.observation).toMatchObject({ value: 0.08, unit: "EUR", detail: "Cardmarket trend", label: "Furret, Darkness Ablaze" });
  });

  it("falls back to the TCGplayer market price", () => {
    const updated = hoursAgo(5).toISOString();
    const result = evaluate(pokemonTcg, tcgdexBody({ pricing: { tcgplayer: { updated, unit: "USD", holo: { marketPrice: 1.25 } } } }));
    expect(result.observation).toMatchObject({ value: 1.25, unit: "USD", detail: "TCGplayer market" });
  });

  it("flags a missing price, an old price and the wrong card", () => {
    expect(failed(pokemonTcg, tcgdexBody({ pricing: null }))).toEqual(["Has a market price", "Price was updated recently"]);
    expect(failed(pokemonTcg, tcgdexBody({ updated: hoursAgo(24 * 10) }))).toEqual(["Price was updated recently"]);
    expect(failed(pokemonTcg, tcgdexBody({ id: "base1-4" }))).toEqual(["Returns the requested card"]);
  });

  it("fails the contract check on a negative price", () => {
    const updated = hoursAgo(5).toISOString();
    expect(failed(pokemonTcg, tcgdexBody({ pricing: { cardmarket: { updated, unit: "EUR", trend: -1 } } }))).toEqual([
      "Matches the card contract",
    ]);
  });
});
