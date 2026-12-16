import { z } from "zod";
import { ageHours, assertion, describeIssues, formatHours, type MonitorDefinition } from "../core.ts";

const FeedSchema = z.object({
  type: z.literal("FeatureCollection"),
  metadata: z.object({
    generated: z.number(),
    title: z.string(),
    status: z.number(),
    count: z.number().int().nonnegative(),
  }),
  features: z.array(
    z.object({
      type: z.literal("Feature"),
      id: z.string(),
      properties: z.object({
        mag: z.number().nullable(),
        place: z.string().nullable(),
        time: z.number(),
        url: z.url(),
      }),
    }),
  ),
});

/** USGS regenerates the summary feeds every minute; allow for CDN caching. */
const MAX_FEED_AGE_HOURS = 0.5;
/** The feed covers the past day; a small margin covers clock skew and caching. */
const MAX_EVENT_AGE_HOURS = 25;

export const usgsEarthquakes: MonitorDefinition = {
  info: {
    id: "usgs-earthquakes",
    name: "Earthquakes",
    description: "USGS feed of magnitude 4.5+ earthquakes worldwide in the past day.",
    source: { name: "USGS", url: "https://earthquake.usgs.gov/earthquakes/feed/" },
    endpoint: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson",
    schedule: "Every 3 hours",
  },
  budgetMs: 3_000,
  evaluate({ body }, now) {
    const parsed = FeedSchema.safeParse(body);
    if (!parsed.success) {
      return {
        assertions: [assertion("Matches the GeoJSON feed contract", false, "FeatureCollection", describeIssues(parsed.error.issues))],
        observation: null,
      };
    }
    const feed = parsed.data;
    const feedAge = ageHours(feed.metadata.generated, now);
    const oldest = Math.max(0, ...feed.features.map((f) => ageHours(f.properties.time, now)));
    const strongest = feed.features
      .filter((f) => f.properties.mag !== null)
      .sort((a, b) => (b.properties.mag ?? 0) - (a.properties.mag ?? 0))[0];

    return {
      assertions: [
        assertion("Matches the GeoJSON feed contract", true),
        assertion(
          "Event count matches the metadata",
          feed.metadata.count === feed.features.length,
          String(feed.metadata.count),
          String(feed.features.length),
        ),
        assertion("Feed was generated recently", feedAge <= MAX_FEED_AGE_HOURS, `≤ ${formatHours(MAX_FEED_AGE_HOURS)}`, formatHours(feedAge)),
        assertion("Every event is from the past day", oldest <= MAX_EVENT_AGE_HOURS, `≤ ${MAX_EVENT_AGE_HOURS} h`, formatHours(oldest)),
      ],
      observation: {
        label: "M4.5+ earthquakes in the past day",
        value: feed.features.length,
        unit: "events",
        asOf: new Date(feed.metadata.generated).toISOString(),
        ...(strongest
          ? {
              detail: `Strongest: M${strongest.properties.mag?.toFixed(1)}${strongest.properties.place ? `, ${strongest.properties.place}` : ""}`,
              link: strongest.properties.url,
            }
          : { link: "https://earthquake.usgs.gov/earthquakes/map/" }),
      },
    };
  },
};
