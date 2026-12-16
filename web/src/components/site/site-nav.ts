import type { Text } from "@/lib/i18n";
import { site } from "@/content/site";

/** Links in the site's top bar, on the landing page, case studies and the blog. */
export const siteNav: { href: string; label: Text; external?: boolean }[] = [
  { href: "/dashboard/", label: { en: "Dashboard", es: "Dashboard" } },
  { href: "/demo/", label: { en: "Lab Shop", es: "Lab Shop" } },
  { href: "/work/", label: { en: "Case studies", es: "Casos" } },
  { href: "/blog/", label: { en: "Blog", es: "Blog" } },
  { href: site.repoUrl, label: { en: "GitHub", es: "GitHub" }, external: true },
];
