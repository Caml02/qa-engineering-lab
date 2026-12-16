"use client";

import { useEffect, useState } from "react";
import type { Loaded } from "@/lib/theater";

/** Runs `load` whenever `key` changes and returns its latest result. Null key means nothing to load. */
export function useLoaded<T>(key: string | null, load: () => Promise<Loaded<T>>): Loaded<T> {
  const [result, setResult] = useState<{ key: string | null; data: Loaded<T> }>({
    key: null,
    data: { state: "loading" },
  });
  useEffect(() => {
    if (key === null) return;
    let active = true;
    load().then((data) => {
      if (active) setResult({ key, data });
    });
    return () => {
      active = false;
    };
    // `load` is recreated each render; `key` says when it needs to run again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return result.key === key ? result.data : { state: "loading" };
}
