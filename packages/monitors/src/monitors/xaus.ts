import { z } from "zod";
import { ageHours, assertion, describeIssues, formatHours, type MonitorDefinition } from "../core.ts";

const SpotSchema = z.object({
  xau: z.object({ price: z.number(), currency: z.string(), unit: z.string() }),
  spot_usd_oz: z.number(),
  data_state: z.object({
    status: z.enum(["fresh", "stale", "unavailable"]),
    as_of: z.string(),
  }),
  stale: z.boolean(),
  price_as_of: z.string(),
});

/** Gold does not trade at weekends, so the last price can be a few days old. */
const MAX_PRICE_AGE_HOURS = 96;
const PRICE_BAND = { min: 500, max: 20_000 } as const;

export const goldSpot: MonitorDefinition = {
  info: {
    id: "gold-spot",
    name: "Gold spot price",
    description: "Indicative XAU/USD spot price per troy ounce. Reference data, not a tradable quote.",
    source: { name: "XAUS", url: "https://xaus.com/" },
    endpoint: "https://xaus.com/api/v1/spot?compact=1",
    schedule: "Every 3 hours",
  },
  budgetMs: 3_000,
  evaluate({ body }, now) {
    const parsed = SpotSchema.safeParse(body);
    if (!parsed.success) {
      return {
        assertions: [assertion("Matches the spot price contract", false, "xau, spot_usd_oz, data_state", describeIssues(parsed.error.issues))],
        observation: null,
      };
    }
    const spot = parsed.data;
    const age = ageHours(spot.price_as_of, now);
    return {
      assertions: [
        assertion("Matches the spot price contract", true),
        assertion("Price is quoted in USD per troy ounce", spot.xau.currency === "USD", "USD", spot.xau.currency),
        assertion("Source reports data as available", spot.data_state.status !== "unavailable", "fresh or stale", spot.data_state.status),
        assertion("Feed is not marked stale", !spot.stale, "false", String(spot.stale)),
        assertion(
          "Price is within a plausible band",
          spot.spot_usd_oz >= PRICE_BAND.min && spot.spot_usd_oz <= PRICE_BAND.max,
          `${PRICE_BAND.min}–${PRICE_BAND.max} USD`,
          String(spot.spot_usd_oz),
        ),
        assertion("Price is recent", age <= MAX_PRICE_AGE_HOURS, `≤ ${MAX_PRICE_AGE_HOURS} h`, formatHours(age)),
      ],
      observation: {
        label: "Gold, USD per troy ounce",
        value: spot.spot_usd_oz,
        unit: "USD/oz",
        asOf: Number.isNaN(Date.parse(spot.price_as_of)) ? null : new Date(spot.price_as_of).toISOString(),
        detail: "Indicative price from xaus.com",
        link: "https://xaus.com/",
      },
    };
  },
};
