import { z } from "zod";
import { ageHours, assertion, describeIssues, formatHours, type MonitorDefinition } from "../core.ts";

const CARD_ID = "swsh3-136";

const Price = z.number().nonnegative();
const VariantSchema = z.object({ marketPrice: Price.optional(), midPrice: Price.optional() });

const CardSchema = z.object({
  id: z.string(),
  name: z.string(),
  set: z.object({ id: z.string(), name: z.string() }),
  pricing: z
    .object({
      cardmarket: z
        .object({ updated: z.string(), unit: z.string(), avg: Price.optional(), trend: Price.optional(), low: Price.optional() })
        .nullish(),
      tcgplayer: z
        .object({
          updated: z.string(),
          unit: z.string(),
          normal: VariantSchema.nullish(),
          reverse: VariantSchema.nullish(),
          holo: VariantSchema.nullish(),
        })
        .nullish(),
    })
    .nullish(),
});

/** Market prices refresh daily at most; a week covers provider hiccups. */
const MAX_PRICE_AGE_HOURS = 24 * 7;

export const pokemonTcg: MonitorDefinition = {
  info: {
    id: "pokemon-tcg",
    name: "Pokémon TCG prices",
    description: "Market price of one Pokémon card (Furret, Darkness Ablaze) as reported by TCGdex from Cardmarket and TCGplayer.",
    source: { name: "TCGdex", url: "https://tcgdex.dev/" },
    endpoint: `https://api.tcgdex.net/v2/en/cards/${CARD_ID}`,
    schedule: "Every 3 hours",
  },
  budgetMs: 3_000,
  evaluate({ body }, now) {
    const parsed = CardSchema.safeParse(body);
    if (!parsed.success) {
      return {
        assertions: [assertion("Matches the card contract", false, "id, name, set, pricing", describeIssues(parsed.error.issues))],
        observation: null,
      };
    }
    const card = parsed.data;
    const cardmarket = card.pricing?.cardmarket ?? null;
    const tcgplayer = card.pricing?.tcgplayer ?? null;
    const tcgVariant = tcgplayer?.normal ?? tcgplayer?.holo ?? tcgplayer?.reverse ?? null;

    const price =
      cardmarket?.trend !== undefined && cardmarket !== null
        ? { value: cardmarket.trend, unit: cardmarket.unit, market: "Cardmarket trend", updated: cardmarket.updated }
        : tcgVariant?.marketPrice !== undefined && tcgplayer !== null
          ? { value: tcgVariant.marketPrice, unit: tcgplayer.unit, market: "TCGplayer market", updated: tcgplayer.updated }
          : null;
    const age = price ? ageHours(price.updated, now) : Number.NaN;

    return {
      assertions: [
        assertion("Matches the card contract", true),
        assertion("Returns the requested card", card.id === CARD_ID, CARD_ID, card.id),
        assertion("Has a market price", price !== null, "Cardmarket or TCGplayer price", price ? price.market : "none"),
        assertion("Price was updated recently", age <= MAX_PRICE_AGE_HOURS, `≤ ${MAX_PRICE_AGE_HOURS / 24} days`, formatHours(age)),
      ],
      observation: price
        ? {
            label: `${card.name}, ${card.set.name}`,
            value: price.value,
            unit: price.unit,
            asOf: Number.isNaN(Date.parse(price.updated)) ? null : new Date(price.updated).toISOString(),
            detail: price.market,
            link: "https://tcgdex.dev/",
          }
        : null,
    };
  },
};
