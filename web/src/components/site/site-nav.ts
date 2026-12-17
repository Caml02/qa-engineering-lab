import type { Text } from "@/lib/i18n";
import { site } from "@/content/site";

/** Links in the site's top bar, on the landing page and the case studies. */
export const siteNav: { href: string; label: Text; external?: boolean }[] = [
  { href: "/dashboard/", label: { en: "Dashboard", es: "Dashboard" } },
  { href: "/demo/", label: { en: "Lab Shop", es: "Lab Shop" } },
  { href: site.repoUrl, label: { en: "GitHub", es: "GitHub" }, external: true },
];
