import type { Text } from "@/lib/i18n";
import type { TestArea } from "./types";

export type ManualCase = {
  /** MT-xxx, listed in docs/TEST_CATALOG.md. */
  id: string;
  area: TestArea;
  /** The page to test, on this site. */
  page: string;
  title: Text;
  /** What has to be true before the first step. */
  setup: Text;
  steps: Text[];
  expected: Text;
  /** Automated tests that cover the same behavior, by id. A manual case stays useful as a second look. */
  automatedBy: string[];
};

/**
 * Manual test cases for this site: what a person checks by hand, step by step, with the result
 * to expect. The Manual tests page lets a visitor mark each one in their browser.
 */
export const manualCases: ManualCase[] = [
  {
    id: "MT-001",
    area: "shop",
    page: "/demo/login/",
    title: { en: "Sign in to Lab Shop with the demo account", es: "Iniciar sesión en Lab Shop con la cuenta demo" },
    setup: { en: "Signed out, and the sign-in is not locked.", es: "Sesión cerrada y el inicio de sesión sin bloqueo." },
    steps: [
      { en: "Open Lab Shop's Sign in page.", es: "Abre la página Sign in de Lab Shop." },
      { en: "Type the email and password shown in the Demo account box.", es: "Escribe el correo y la contraseña que muestra el recuadro Demo account." },
      { en: "Press Sign in, then reload the page.", es: "Presiona Sign in y luego recarga la página." },
    ],
    expected: {
      en: "The header shows the demo account, and it is still signed in after the reload.",
      es: "El encabezado muestra la cuenta demo, y sigue con sesión iniciada después de recargar.",
    },
    automatedBy: ["S-006"],
  },
  {
    id: "MT-002",
    area: "shop",
    page: "/demo/login/",
    title: { en: "Three wrong passwords lock the sign-in", es: "Tres contraseñas incorrectas bloquean el inicio de sesión" },
    setup: { en: "Signed out, and the sign-in is not locked.", es: "Sesión cerrada y el inicio de sesión sin bloqueo." },
    steps: [
      { en: "Type the demo email and a wrong password, then press Sign in.", es: "Escribe el correo demo y una contraseña incorrecta, y presiona Sign in." },
      { en: "Repeat twice more with wrong passwords.", es: "Repite dos veces más con contraseñas incorrectas." },
      { en: "Now type the right password and press Sign in.", es: "Ahora escribe la contraseña correcta y presiona Sign in." },
      { en: "Press Reset the demo lock and sign in again.", es: "Presiona Reset the demo lock e inicia sesión de nuevo." },
    ],
    expected: {
      en: "The first try says 2 tries are left, the third locks the form, the right password is refused while locked, and it works after the reset.",
      es: "El primer intento dice que quedan 2, el tercero bloquea el formulario, la contraseña correcta se rechaza mientras está bloqueado y funciona después del reinicio.",
    },
    automatedBy: ["S-007", "S-008"],
  },
  {
    id: "MT-003",
    area: "shop",
    page: "/demo/",
    title: { en: "Search and filter the catalog", es: "Buscar y filtrar el catálogo" },
    setup: { en: "Lab Shop's home page is open.", es: "La página principal de Lab Shop está abierta." },
    steps: [
      { en: "Type a word from a product name in the search box.", es: "Escribe una palabra del nombre de un producto en el buscador." },
      { en: "Type a word that matches nothing.", es: "Escribe una palabra que no coincida con nada." },
      { en: "Clear the search and pick a category.", es: "Borra la búsqueda y elige una categoría." },
    ],
    expected: {
      en: "Only matching products show, an empty search says nothing was found, and a category shows only its products.",
      es: "Solo aparecen los productos que coinciden, una búsqueda vacía dice que no hay resultados y una categoría muestra solo sus productos.",
    },
    automatedBy: ["S-001"],
  },
  {
    id: "MT-004",
    area: "shop",
    page: "/demo/cart/",
    title: { en: "The cart stops at the stock limit", es: "El carrito se detiene en el límite de existencias" },
    setup: { en: "The cart is empty.", es: "El carrito está vacío." },
    steps: [
      { en: "Add one product several times, more than its stock.", es: "Agrega un producto varias veces, más que sus existencias." },
      { en: "Open the cart and reload the page.", es: "Abre el carrito y recarga la página." },
      { en: "Try to add a sold-out product.", es: "Intenta agregar un producto agotado." },
    ],
    expected: {
      en: "The quantity never goes past the stock or 5, the cart survives the reload, and a sold-out product cannot be added.",
      es: "La cantidad nunca pasa de las existencias ni de 5, el carrito sigue después de recargar y un producto agotado no se puede agregar.",
    },
    automatedBy: ["S-002", "S-003"],
  },
  {
    id: "MT-005",
    area: "shop",
    page: "/demo/cart/",
    title: { en: "Coupon QA10 and free shipping", es: "Cupón QA10 y envío gratis" },
    setup: { en: "The cart has products worth less than $50.", es: "El carrito tiene productos por menos de $50." },
    steps: [
      { en: "Check the shipping line in the cart.", es: "Revisa la línea de envío en el carrito." },
      { en: "Type a made-up coupon and press Apply.", es: "Escribe un cupón inventado y presiona Apply." },
      { en: "Type QA10 and press Apply.", es: "Escribe QA10 y presiona Apply." },
      { en: "Add products until the total after the discount is $50 or more.", es: "Agrega productos hasta que el total con descuento sea de $50 o más." },
    ],
    expected: {
      en: "Shipping is $5 under $50, the made-up code is refused, QA10 takes 10% off the subtotal, and shipping becomes free from $50.",
      es: "El envío cuesta $5 por debajo de $50, el código inventado se rechaza, QA10 quita 10% al subtotal y el envío es gratis desde $50.",
    },
    automatedBy: ["S-004"],
  },
  {
    id: "MT-006",
    area: "shop",
    page: "/demo/checkout/",
    title: { en: "Checkout catches every empty or wrong field", es: "El pago detecta cada campo vacío o incorrecto" },
    setup: { en: "The cart has at least one product.", es: "El carrito tiene al menos un producto." },
    steps: [
      { en: "Open checkout and press Place order with the form empty.", es: "Abre el pago y presiona Place order con el formulario vacío." },
      { en: "Fill the form with a 4-digit ZIP code and press Place order.", es: "Llena el formulario con un código postal de 4 dígitos y presiona Place order." },
      { en: "Fix the ZIP code and press Place order.", es: "Corrige el código postal y presiona Place order." },
    ],
    expected: {
      en: "Each empty field explains what it needs and the cursor moves to the first one, the short ZIP is refused, and the fixed form shows an order number like LAB-7K2Q9X.",
      es: "Cada campo vacío explica qué necesita y el cursor va al primero, el código corto se rechaza y el formulario corregido muestra un número de pedido como LAB-7K2Q9X.",
    },
    automatedBy: ["S-004"],
  },
  {
    id: "MT-007",
    area: "site",
    page: "/",
    title: { en: "Language and theme are remembered", es: "El idioma y el tema se recuerdan" },
    setup: { en: "Any page of the site is open.", es: "Cualquier página del sitio está abierta." },
    steps: [
      { en: "Switch the language with the button in the top bar.", es: "Cambia el idioma con el botón de la barra superior." },
      { en: "Switch between light and dark theme.", es: "Cambia entre tema claro y oscuro." },
      { en: "Reload the page and open another page.", es: "Recarga la página y abre otra página." },
    ],
    expected: {
      en: "All text changes language, the colors change theme, and both choices stay after the reload and on the next page.",
      es: "Todo el texto cambia de idioma, los colores cambian de tema y ambas elecciones se mantienen al recargar y en la siguiente página.",
    },
    automatedBy: ["P-001", "P-003"],
  },
  {
    id: "MT-008",
    area: "site",
    page: "/dashboard/",
    title: { en: "Site search finds a page", es: "La búsqueda del sitio encuentra una página" },
    setup: { en: "The dashboard is open.", es: "El dashboard está abierto." },
    steps: [
      { en: "Press Ctrl+K (Cmd+K on a Mac).", es: "Presiona Ctrl+K (Cmd+K en Mac)." },
      { en: "Type practica, without the accent.", es: "Escribe practica, sin acento." },
      { en: "Pick a result, then search for a made-up word.", es: "Elige un resultado y luego busca una palabra inventada." },
    ],
    expected: {
      en: "The search opens, finds the practice pages without the accent, opens the one picked, and says when nothing matches.",
      es: "La búsqueda se abre, encuentra las páginas de práctica sin acento, abre la elegida y avisa cuando nada coincide.",
    },
    automatedBy: ["P-004"],
  },
  {
    id: "MT-009",
    area: "site",
    page: "/dashboard/",
    title: { en: "The dashboard works with the keyboard alone", es: "El dashboard funciona solo con el teclado" },
    setup: { en: "The dashboard is open; put the mouse aside.", es: "El dashboard está abierto; deja el mouse a un lado." },
    steps: [
      { en: "Press Tab once.", es: "Presiona Tab una vez." },
      { en: "Press Enter on the skip link.", es: "Presiona Enter en el enlace para saltar al contenido." },
      { en: "Keep pressing Tab through the page and open a section with Enter.", es: "Sigue presionando Tab por la página y abre una sección con Enter." },
    ],
    expected: {
      en: "The first stop is the skip link, it moves focus to the content, every control shows a visible focus ring, and sections open with Enter.",
      es: "La primera parada es el enlace para saltar, mueve el foco al contenido, cada control muestra un borde de foco visible y las secciones abren con Enter.",
    },
    automatedBy: ["A-002"],
  },
  {
    id: "MT-010",
    area: "site",
    page: "/dashboard/",
    title: { en: "Pages fit a phone screen", es: "Las páginas caben en la pantalla de un teléfono" },
    setup: { en: "Use a phone, or a browser window about 390 pixels wide.", es: "Usa un teléfono o una ventana del navegador de unos 390 píxeles de ancho." },
    steps: [
      { en: "Open the landing page, the dashboard and Lab Shop.", es: "Abre la landing, el dashboard y Lab Shop." },
      { en: "On the dashboard, open the menu and pick a section.", es: "En el dashboard, abre el menú y elige una sección." },
    ],
    expected: {
      en: "Nothing runs past the right edge, the text is readable without zooming, and the menu opens, closes and marks the current section.",
      es: "Nada se sale por el borde derecho, el texto se lee sin hacer zoom y el menú abre, cierra y marca la sección actual.",
    },
    automatedBy: ["R-001"],
  },
  {
    id: "MT-011",
    area: "learn",
    page: "/dashboard/exam/",
    title: { en: "The level check grades and remembers a result", es: "El examen de nivel califica y recuerda el resultado" },
    setup: { en: "The QA level check page is open.", es: "La página del examen de nivel de QA está abierta." },
    steps: [
      { en: "Start the exam and answer every question.", es: "Empieza el examen y responde todas las preguntas." },
      { en: "Press Finish and grade.", es: "Presiona Finish and grade." },
      { en: "Reload the page.", es: "Recarga la página." },
    ],
    expected: {
      en: "The result shows a score out of 20, pass or not yet at 65%, a score per chapter and each missed question explained, and the reload lists it under your last results.",
      es: "El resultado muestra el puntaje de 20, aprobado o todavía no al 65%, el puntaje por capítulo y cada pregunta fallada explicada, y al recargar aparece en tus últimos resultados.",
    },
    automatedBy: ["Q-003", "Q-004"],
  },
  {
    id: "MT-012",
    area: "learn",
    page: "/dashboard/locators/",
    title: { en: "The locator playground highlights matches", es: "El área de práctica de localizadores resalta coincidencias" },
    setup: { en: "The Locator practice page is open.", es: "La página de práctica de localizadores está abierta." },
    steps: [
      { en: "Pick CSS and type #pg-email.", es: "Elige CSS y escribe #pg-email." },
      { en: "Pick Playwright and type page.getByRole('button').click().", es: "Elige Playwright y escribe page.getByRole('button').click()." },
      { en: "Pick XPath and type //div[.", es: "Elige XPath y escribe //div[." },
    ],
    expected: {
      en: "The email field is highlighted with 1 match, the click explains a strict mode violation, and the broken XPath is reported as invalid.",
      es: "El campo de correo se resalta con 1 coincidencia, el click explica una violación de modo estricto y el XPath roto se marca como inválido.",
    },
    automatedBy: ["Q-005"],
  },
  {
    id: "MT-013",
    area: "dashboard",
    page: "/dashboard/runs/",
    title: { en: "Run it yourself explains itself while it is off", es: "Pruébalo tú se explica mientras está apagado" },
    setup: { en: "Run it yourself has no keys yet.", es: "Pruébalo tú aún no tiene llaves." },
    steps: [
      { en: "Open Test runs and find Run it yourself.", es: "Abre Corridas y busca Pruébalo tú." },
      { en: "Pick a test from its list.", es: "Elige una prueba de su lista." },
    ],
    expected: {
      en: "It says it is switched off, links to the recorded runs and shows the command to run that test on your own computer.",
      es: "Dice que está apagado, enlaza las corridas grabadas y muestra el comando para correr esa prueba en tu computadora.",
    },
    automatedBy: ["Y-001"],
  },
];

/** What a person found when they ran a manual case. */
export const manualMarks = ["passed", "failed", "blocked"] as const;
export type ManualMark = (typeof manualMarks)[number];
export type ManualMarks = Partial<Record<string, ManualMark>>;

/** Saved marks, read defensively: unknown cases and values are dropped. */
export function parseMarks(raw: string | null): ManualMarks {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const ids = new Set(manualCases.map((test) => test.id));
    const marks: ManualMarks = {};
    for (const [id, mark] of Object.entries(value)) {
      if (ids.has(id) && (manualMarks as readonly unknown[]).includes(mark)) marks[id] = mark as ManualMark;
    }
    return marks;
  } catch {
    return {};
  }
}

export function tallyMarks(marks: ManualMarks) {
  const tally = { passed: 0, failed: 0, blocked: 0, notRun: 0 };
  for (const test of manualCases) {
    const mark = marks[test.id];
    if (mark) tally[mark] += 1;
    else tally.notRun += 1;
  }
  return tally;
}
