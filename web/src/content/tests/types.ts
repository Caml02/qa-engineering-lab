import type { Text } from "@/lib/i18n";

/** What kind of test it is. Every case has exactly one. */
export const testTypes = ["unit", "integration", "e2e", "api", "accessibility", "visual", "responsive", "manual"] as const;
export type TestType = (typeof testTypes)[number];

/** The part of the app a test protects. */
export const testAreas = ["shop", "dashboard", "learn", "site", "monitors", "pipeline"] as const;
export type TestArea = (typeof testAreas)[number];

/** When it runs: on every push to the repository, on a schedule, or by a person. */
export type TestRuns = "push" | "schedule" | "hand";

export type InventoryEntry = {
  /** The id in docs/TEST_CATALOG.md. */
  id: string;
  type: TestType;
  area: TestArea;
  runs: TestRuns;
  /** Path from the repository root. Manual cases point at the page they test instead. */
  file: string;
  title: Text;
  /**
   * Words from the test's own title in its spec, used to match a CI failure to this case. Without
   * it, a failure anywhere in the file counts against the case.
   */
  match?: string[];
};

export const typeLabel: Record<TestType, Text> = {
  unit: { en: "Unit", es: "Unitaria" },
  integration: { en: "Integration", es: "Integración" },
  e2e: { en: "End-to-end", es: "End-to-end" },
  api: { en: "API", es: "API" },
  accessibility: { en: "Accessibility", es: "Accesibilidad" },
  visual: { en: "Visual", es: "Visual" },
  responsive: { en: "Responsive", es: "Responsive" },
  manual: { en: "Manual", es: "Manual" },
};

export const typeHelp: Record<TestType, Text> = {
  unit: { en: "One function or rule on its own, in milliseconds.", es: "Una función o regla por sí sola, en milisegundos." },
  integration: {
    en: "Several parts working together: files on disk, a real script, modules chained.",
    es: "Varias partes juntas: archivos en disco, un script real, módulos encadenados.",
  },
  e2e: { en: "A real browser uses the site the way a visitor would.", es: "Un navegador real usa el sitio como lo haría un visitante." },
  api: { en: "Requests to an API and checks of its answer and contract.", es: "Peticiones a una API y revisión de su respuesta y su contrato." },
  accessibility: {
    en: "axe-core and keyboard checks against WCAG 2.1 AA.",
    es: "Revisiones con axe-core y teclado según WCAG 2.1 AA.",
  },
  visual: { en: "Screenshots of key pages attached to each run.", es: "Capturas de las páginas clave adjuntas a cada corrida." },
  responsive: { en: "Pages at phone, tablet and desktop sizes.", es: "Páginas en tamaño de teléfono, tableta y escritorio." },
  manual: { en: "A person follows the steps and compares with the expected result.", es: "Una persona sigue los pasos y compara con el resultado esperado." },
};

export const areaLabel: Record<TestArea, Text> = {
  shop: { en: "Lab Shop and scenarios", es: "Lab Shop y escenarios" },
  dashboard: { en: "Dashboard", es: "Dashboard" },
  learn: { en: "Learning", es: "Aprendizaje" },
  site: { en: "Landing and whole site", es: "Landing y todo el sitio" },
  monitors: { en: "Live Monitors", es: "Monitores en vivo" },
  pipeline: { en: "CI and evidence pipeline", es: "CI y evidencia" },
};

export const runsLabel: Record<TestRuns, Text> = {
  push: { en: "Every push (CI)", es: "Cada push (CI)" },
  schedule: { en: "Every 3 hours", es: "Cada 3 horas" },
  hand: { en: "By hand", es: "A mano" },
};
