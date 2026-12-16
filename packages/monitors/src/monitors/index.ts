import type { MonitorDefinition } from "../core.ts";
import { usdMxn } from "./frankfurter.ts";
import { pokemonTcg } from "./tcgdex.ts";
import { usgsEarthquakes } from "./usgs.ts";
import { goldSpot } from "./xaus.ts";

/** Every scheduled monitor, in the order the dashboard shows them. */
export const monitors: MonitorDefinition[] = [pokemonTcg, usgsEarthquakes, goldSpot, usdMxn];
