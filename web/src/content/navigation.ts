import {
  Accessibility,
  Activity,
  Bug,
  FileText,
  Gauge,
  LayoutDashboard,
  ListChecks,
  PlayCircle,
  Radar,
  ShieldCheck,
  Webhook,
  type LucideIcon,
} from "lucide-react";

export type Section = {
  /** URL segment under /dashboard. Empty string is the overview. */
  slug: string;
  title: string;
  icon: LucideIcon;
  /** What this page will show once its data exists. */
  description: string;
  /** Roadmap phase that brings real data to this page. */
  phase: number;
};

export type NavGroup = { label: string; items: Section[] };

export const navigation: NavGroup[] = [
  {
    label: "Quality",
    items: [
      { slug: "", title: "Overview", icon: LayoutDashboard, phase: 3, description: "Pass rate, flaky tests and run duration across every suite." },
      { slug: "runs", title: "Test runs", icon: PlayCircle, phase: 3, description: "Every recorded run with its video, trace, steps and logs, ready to replay." },
      { slug: "test-cases", title: "Test cases", icon: ListChecks, phase: 3, description: "The catalog of approved tests, what each one covers and its latest result." },
      { slug: "bugs", title: "Bugs", icon: Bug, phase: 7, description: "Bug reports linked to the failing test, the requirement and the fix." },
    ],
  },
  {
    label: "Areas",
    items: [
      { slug: "api", title: "API", icon: Webhook, phase: 5, description: "Contract and schema checks with Postman/Newman, compared run by run." },
      { slug: "performance", title: "Performance", icon: Gauge, phase: 6, description: "Lighthouse budgets and k6 load results for this project's own app." },
      { slug: "accessibility", title: "Accessibility", icon: Accessibility, phase: 6, description: "axe-core findings per page, grouped by impact." },
      { slug: "security", title: "Security", icon: ShieldCheck, phase: 8, description: "Dependency, code and baseline scan results for this project only." },
    ],
  },
  {
    label: "Resources",
    items: [
      { slug: "monitors", title: "Live Monitors", icon: Radar, phase: 2, description: "Scheduled checks against public APIs: Pokémon TCG prices, earthquakes, gold and USD/MXN." },
      { slug: "reports", title: "Reports", icon: FileText, phase: 4, description: "HTML reports and artifacts published by CI for each commit." },
      { slug: "activity", title: "Activity", icon: Activity, phase: 4, description: "What changed and what ran, commit by commit." },
    ],
  },
];

export const sections: Section[] = navigation.flatMap((group) => group.items);

/** Sections with a page of their own instead of the generic empty state. */
export const builtSections = new Set(["monitors"]);

export function findSection(slug: string): Section | undefined {
  return sections.find((section) => section.slug === slug);
}

export function sectionHref(slug: string) {
  return slug ? `/dashboard/${slug}/` : "/dashboard/";
}
