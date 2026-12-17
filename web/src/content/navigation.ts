import {
  Accessibility,
  Activity,
  BookOpen,
  ClipboardCheck,
  Crosshair,
  Bug,
  FileText,
  FlaskConical,
  Gauge,
  GraduationCap,
  Hand,
  LayoutDashboard,
  ListChecks,
  PlayCircle,
  Radar,
  ShieldCheck,
  TestTubes,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import type { Text } from "@/lib/i18n";

export type Section = {
  /** URL segment under /dashboard. Empty string is the overview. */
  slug: string;
  title: Text;
  icon: LucideIcon;
  /** What this page will show once its data exists. */
  description: Text;
  /** Roadmap phase that brings real data to this page. */
  phase: number;
};

export type NavGroup = { label: Text; items: Section[] };

export const navigation: NavGroup[] = [
  {
    label: { en: "Tests", es: "Pruebas" },
    items: [
      { slug: "", title: { en: "Overview", es: "Resumen" }, icon: LayoutDashboard, phase: 3, description: { en: "How many tests there are, of which type, and what the last run passed and failed.", es: "Cuántas pruebas hay, de qué tipo, y qué pasó y qué falló en la última corrida." } },
      { slug: "tests", title: { en: "Test inventory", es: "Inventario de pruebas" }, icon: TestTubes, phase: 4, description: { en: "Every test case by type, with its file and its last CI result.", es: "Cada caso de prueba por tipo, con su archivo y su último resultado del CI." } },
      { slug: "manual", title: { en: "Manual tests", es: "Pruebas manuales" }, icon: Hand, phase: 4, description: { en: "Test cases to run by hand, with steps and the expected result.", es: "Casos de prueba para hacer a mano, con pasos y resultado esperado." } },
      { slug: "lab", title: { en: "Scenarios", es: "Escenarios" }, icon: FlaskConical, phase: 4, description: { en: "Every Lab Shop test as a scenario you can try by hand, start on the site or run on your machine.", es: "Cada prueba de Lab Shop como escenario que puedes probar a mano, iniciar en el sitio o correr en tu computadora." } },
      { slug: "runs", title: { en: "Test runs", es: "Corridas" }, icon: PlayCircle, phase: 3, description: { en: "Every recorded run with its video, trace, steps and logs, ready to replay.", es: "Cada corrida grabada con su video, trace, pasos y logs, lista para repetirse." } },
      { slug: "test-cases", title: { en: "Test cases", es: "Casos de prueba" }, icon: ListChecks, phase: 3, description: { en: "Every test in the recorded suite and the latest result of each.", es: "Cada prueba de la suite grabada y el último resultado de cada una." } },
      { slug: "reports", title: { en: "Reports", es: "Reportes" }, icon: FileText, phase: 4, description: { en: "Unit and end-to-end results that CI publishes for each commit to main, with links to its artifacts.", es: "Resultados unitarios y end-to-end que publica el CI por cada commit a main, con enlaces a sus artefactos." } },
      { slug: "activity", title: { en: "Activity", es: "Actividad" }, icon: Activity, phase: 4, description: { en: "Each commit to main, what ran on it and how it ended.", es: "Cada commit a main, qué corrió y cómo terminó." } },
      { slug: "bugs", title: { en: "Bugs", es: "Bugs" }, icon: Bug, phase: 7, description: { en: "Bug reports linked to the failing test, the requirement and the fix.", es: "Reportes de bugs ligados a la prueba que falla, el requisito y la corrección." } },
    ],
  },
  {
    label: { en: "Learn", es: "Aprender" },
    items: [
      { slug: "how-it-works", title: { en: "How a test works", es: "Cómo funciona una prueba" }, icon: BookOpen, phase: 4, description: { en: "The sign-in test line by line, next to what each line does on screen, with a short quiz.", es: "La prueba de inicio de sesión línea por línea, junto a lo que hace cada línea en pantalla, con un mini quiz." } },
      { slug: "practice", title: { en: "QA practice", es: "Práctica de QA" }, icon: GraduationCap, phase: 4, description: { en: "Practice questions on the ISTQB Foundation Level syllabus, each answer explained.", es: "Preguntas de práctica del temario ISTQB Foundation Level, con cada respuesta explicada." } },
      { slug: "locators", title: { en: "Locator practice", es: "Práctica de localizadores" }, icon: Crosshair, phase: 4, description: { en: "CSS, XPath and Playwright locators on a live practice page, with challenges and a review.", es: "Localizadores CSS, XPath y de Playwright en una página de práctica en vivo, con retos y un repaso." } },
      { slug: "exam", title: { en: "QA level check", es: "Examen de nivel de QA" }, icon: ClipboardCheck, phase: 4, description: { en: "A graded exam with a score per chapter, what to review and your progress in this browser.", es: "Un examen con calificación, puntaje por capítulo, qué repasar y tu avance en este navegador." } },
    ],
  },
  {
    label: { en: "Areas", es: "Áreas" },
    items: [
      { slug: "api", title: { en: "API", es: "API" }, icon: Webhook, phase: 5, description: { en: "Contract and schema checks with Postman/Newman, compared run by run.", es: "Pruebas de contrato y esquema con Postman/Newman, comparadas corrida por corrida." } },
      { slug: "performance", title: { en: "Performance", es: "Rendimiento" }, icon: Gauge, phase: 6, description: { en: "Lighthouse budgets and k6 load results for this project's own app.", es: "Presupuestos de Lighthouse y pruebas de carga con k6 sobre la app de este proyecto." } },
      { slug: "accessibility", title: { en: "Accessibility", es: "Accesibilidad" }, icon: Accessibility, phase: 6, description: { en: "axe-core findings per page, grouped by impact.", es: "Hallazgos de axe-core por página, agrupados por impacto." } },
      { slug: "security", title: { en: "Security", es: "Seguridad" }, icon: ShieldCheck, phase: 8, description: { en: "Dependency, code and baseline scan results for this project only.", es: "Escaneos de dependencias, código y línea base, solo de este proyecto." } },
    ],
  },
  {
    label: { en: "Monitoring", es: "Monitoreo" },
    items: [
      { slug: "monitors", title: { en: "Live Monitors", es: "Monitores en vivo" }, icon: Radar, phase: 2, description: { en: "Scheduled checks against public APIs: Pokémon TCG prices, earthquakes, gold and USD/MXN.", es: "Revisiones programadas contra APIs públicas: precios de cartas Pokémon, sismos, oro y USD/MXN." } },
    ],
  },
];

export const sections: Section[] = navigation.flatMap((group) => group.items);

/** Sections with a page of their own instead of the generic empty state. */
export const builtSections = new Set(["tests", "manual", "lab", "how-it-works", "practice", "locators", "exam", "monitors", "runs", "test-cases", "reports", "activity"]);

export function findSection(slug: string): Section | undefined {
  return sections.find((section) => section.slug === slug);
}

export function sectionHref(slug: string) {
  return slug ? `/dashboard/${slug}/` : "/dashboard/";
}
