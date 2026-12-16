"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { loadMonitorData, type MonitorData } from "@/lib/monitors";

/** Loads the published monitor snapshot once on mount. */
export function useMonitorData(): MonitorData {
  const [data, setData] = useState<MonitorData>({ state: "loading" });
  useEffect(() => {
    let active = true;
    loadMonitorData(site.monitorDataUrl).then((result) => {
      if (active) setData(result);
    });
    return () => {
      active = false;
    };
  }, []);
  return data;
}
