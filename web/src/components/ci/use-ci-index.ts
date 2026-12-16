"use client";

import { useLoaded } from "@/components/theater/use-loaded";
import { site } from "@/content/site";
import { loadCiIndex } from "@/lib/ci";

export const useCiIndex = () => useLoaded("ci-index", () => loadCiIndex(site.ciDataUrl));
