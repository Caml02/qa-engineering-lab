/**
 * Helpers for unit tests only. The bodies built here are synthetic inputs shaped
 * after each provider's documented response. They are never stored or published.
 */
export const NOW = new Date("2026-03-10T12:00:00.000Z");

export function hoursAgo(hours: number): Date {
  return new Date(NOW.getTime() - hours * 3_600_000);
}

export function jsonResponse(body: unknown, init: { status?: number; contentType?: string } = {}): Response {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": init.contentType ?? "application/json" },
  });
}

export function usgsBody(overrides: { generated?: Date; times?: Date[]; count?: number } = {}) {
  const times = overrides.times ?? [hoursAgo(2), hoursAgo(10)];
  return {
    type: "FeatureCollection",
    metadata: {
      generated: (overrides.generated ?? hoursAgo(0.05)).getTime(),
      title: "USGS Magnitude 4.5+ Earthquakes, Past Day",
      status: 200,
      count: overrides.count ?? times.length,
    },
    features: times.map((time, i) => ({
      type: "Feature",
      id: `test${i}`,
      properties: { mag: 4.6 + i, place: `Test place ${i}`, time: time.getTime(), url: `https://example.com/event/${i}` },
    })),
  };
}

export function frankfurterBody(overrides: { base?: string; date?: string; mxn?: number } = {}) {
  return { amount: 1, base: overrides.base ?? "USD", date: overrides.date ?? "2026-03-09", rates: { MXN: overrides.mxn ?? 18.5 } };
}

export function xausBody(overrides: { price?: number; stale?: boolean; status?: string; asOf?: Date; currency?: string } = {}) {
  const price = overrides.price ?? 3000;
  const asOf = (overrides.asOf ?? hoursAgo(0.1)).toISOString();
  return {
    xau: { price, currency: overrides.currency ?? "USD", unit: "troy_oz" },
    spot_usd_oz: price,
    data_state: { status: overrides.status ?? "fresh", as_of: asOf, source: "upstream", age_seconds: 8 },
    stale: overrides.stale ?? false,
    price_as_of: asOf,
    updated_at: asOf,
  };
}

export function tcgdexBody(overrides: { id?: string; pricing?: unknown; updated?: Date } = {}) {
  const updated = (overrides.updated ?? hoursAgo(20)).toISOString();
  return {
    id: overrides.id ?? "swsh3-136",
    name: "Furret",
    set: { id: "swsh3", name: "Darkness Ablaze" },
    pricing:
      overrides.pricing === undefined
        ? {
            cardmarket: { updated, unit: "EUR", avg: 0.1, low: 0.02, trend: 0.08 },
            tcgplayer: { updated, unit: "USD", normal: { marketPrice: 0.09 } },
          }
        : overrides.pricing,
  };
}
