import { navigation, sectionHref } from "@/content/navigation";
import { repoPath } from "@/content/site";
import type { Locale, Text } from "./i18n";

export type SearchEntry = {
  id: string;
  title: Text;
  description: Text;
  href: string;
  group: Text;
  /** Extra words that should find this entry, in either language. */
  keywords?: string;
  external?: boolean;
};

const pages: Text = { en: "Pages", es: "Páginas" };
const shop: Text = { en: "Lab Shop demo", es: "Demo Lab Shop" };
const docs: Text = { en: "Documentation", es: "Documentación" };

export const searchIndex: SearchEntry[] = [
  {
    id: "home",
    title: { en: "Home", es: "Inicio" },
    description: { en: "What the lab is and where it is going.", es: "Qué es el laboratorio y hacia dónde va." },
    href: "/",
    group: pages,
    keywords: "landing roadmap",
  },
  {
    id: "work",
    title: { en: "Case studies", es: "Casos" },
    description: { en: "QA projects written up, from the lab's CMS.", es: "Proyectos de QA contados, desde el CMS del laboratorio." },
    href: "/work/",
    group: pages,
    keywords: "portfolio portafolio projects proyectos work trabajo",
  },
  {
    id: "blog",
    title: { en: "Blog", es: "Blog" },
    description: { en: "Notes and guides on QA engineering.", es: "Notas y guías sobre QA." },
    href: "/blog/",
    group: pages,
    keywords: "posts articles articulos guides guias",
  },
  ...navigation.flatMap((group) =>
    group.items.map((section) => ({
      id: `section-${section.slug || "overview"}`,
      title: section.title,
      description: section.description,
      href: sectionHref(section.slug),
      group: group.label,
    })),
  ),
  {
    id: "shop",
    title: { en: "Lab Shop", es: "Lab Shop" },
    description: { en: "The demo store the end-to-end suite tests.", es: "La tienda de prueba que revisa la suite end-to-end." },
    href: "/demo/",
    group: shop,
    keywords: "store tienda products productos playwright e2e",
  },
  {
    id: "shop-cart",
    title: { en: "Cart", es: "Carrito" },
    description: { en: "The Lab Shop cart and the QA10 coupon.", es: "El carrito de Lab Shop y el cupón QA10." },
    href: "/demo/cart/",
    group: shop,
    keywords: "coupon cupon",
  },
  {
    id: "shop-checkout",
    title: { en: "Checkout", es: "Pago" },
    description: { en: "The checkout form with its validation.", es: "El formulario de pago con sus validaciones." },
    href: "/demo/checkout/",
    group: shop,
    keywords: "form formulario",
  },
  {
    id: "doc-strategy",
    title: { en: "Testing strategy", es: "Estrategia de pruebas" },
    description: { en: "How the lab decides what to test and with which tool.", es: "Cómo decide el laboratorio qué probar y con qué herramienta." },
    href: repoPath("docs/TESTING_STRATEGY.md"),
    group: docs,
    external: true,
  },
  {
    id: "doc-catalog",
    title: { en: "Test catalog", es: "Catálogo de pruebas" },
    description: { en: "Every test with its id and what it covers.", es: "Cada prueba con su id y lo que cubre." },
    href: repoPath("docs/TEST_CATALOG.md"),
    group: docs,
    external: true,
  },
  {
    id: "doc-architecture",
    title: { en: "Architecture", es: "Arquitectura" },
    description: { en: "How results flow from CI to the dashboard.", es: "Cómo viajan los resultados del CI al dashboard." },
    href: repoPath("docs/ARCHITECTURE.md"),
    group: docs,
    external: true,
  },
  {
    id: "doc-decisions",
    title: { en: "Decisions (ADRs)", es: "Decisiones (ADR)" },
    description: { en: "Why the lab is built the way it is.", es: "Por qué el laboratorio está hecho así." },
    href: repoPath("docs/DECISIONS.md"),
    group: docs,
    keywords: "adr",
    external: true,
  },
];

/** Lower case, without accents, so "busqueda" finds "búsqueda". */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * Every word of the query must appear in the entry's text, in either language.
 * Title matches rank first. An empty query returns the whole index.
 */
export function searchEntries(query: string, locale: Locale, index: SearchEntry[] = searchIndex): SearchEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return index;
  const scored = index.flatMap((entry) => {
    const title = normalize(`${entry.title.en} ${entry.title.es}`);
    const haystack = normalize(
      `${title} ${entry.description.en} ${entry.description.es} ${entry.group.en} ${entry.group.es} ${entry.keywords ?? ""}`,
    );
    if (!words.every((word) => haystack.includes(word))) return [];
    const inTitle = words.filter((word) => title.includes(word)).length;
    const startsLocal = normalize(entry.title[locale]).startsWith(words[0]!) ? 1 : 0;
    return [{ entry, score: inTitle * 2 + startsLocal }];
  });
  return scored.sort((a, b) => b.score - a.score).map(({ entry }) => entry);
}
