import { z } from "zod";
import { ageHours, assertion, describeIssues, type MonitorDefinition } from "../core.ts";

const LatestSchema = z.object({
  amount: z.number(),
  base: z.string(),
  date: z.iso.date(),
  rates: z.object({ MXN: z.number() }),
});

/** Reference rates skip weekends and holidays, so a few days is normal. */
const MAX_RATE_AGE_DAYS = 5;
/** A wide sanity band: a value outside it is almost certainly a data error. */
const RATE_BAND = { min: 10, max: 40 } as const;

export const usdMxn: MonitorDefinition = {
  info: {
    id: "usd-mxn",
    name: "USD/MXN",
    description: "Daily reference exchange rate from US dollars to Mexican pesos.",
    source: { name: "Frankfurter", url: "https://frankfurter.dev/" },
    endpoint: "https://api.frankfurter.dev/v1/latest?base=USD&symbols=MXN",
    schedule: "Every 3 hours",
  },
  budgetMs: 3_000,
  evaluate({ body }, now) {
    const parsed = LatestSchema.safeParse(body);
    if (!parsed.success) {
      return {
        assertions: [assertion("Matches the latest-rates contract", false, "amount, base, date, rates.MXN", describeIssues(parsed.error.issues))],
        observation: null,
      };
    }
    const { base, date, rates } = parsed.data;
    const ageDays = ageHours(`${date}T00:00:00Z`, now) / 24;
    return {
      assertions: [
        assertion("Matches the latest-rates contract", true),
        assertion("Base currency is USD", base === "USD", "USD", base),
        assertion(
          "Rate is within a plausible band",
          rates.MXN >= RATE_BAND.min && rates.MXN <= RATE_BAND.max,
          `${RATE_BAND.min}–${RATE_BAND.max}`,
          String(rates.MXN),
        ),
        assertion("Rate date is recent", ageDays <= MAX_RATE_AGE_DAYS, `≤ ${MAX_RATE_AGE_DAYS} days old`, `${Math.floor(ageDays)} days old`),
      ],
      observation: {
        label: "US dollar in Mexican pesos",
        value: rates.MXN,
        unit: "MXN",
        // The source gives a date, not a time, so no time is invented here.
        asOf: null,
        detail: `Reference rate for ${date}`,
        link: "https://frankfurter.dev/",
      },
    };
  },
};
