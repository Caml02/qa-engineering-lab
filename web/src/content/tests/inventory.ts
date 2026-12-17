import { manualCases } from "./manual-cases";
import { testTypes, type InventoryEntry, type TestType } from "./types";

const roadmap = "web/src/lib/roadmap.test.ts";
const nav = "web/src/content/navigation.test.ts";
const monitorsUnit = "packages/monitors/src/monitors/monitors.test.ts";
const spec = (name: string) => `tests/e2e/specs/${name}.spec.ts`;

/**
 * Every automated test case in the repository, typed and in both languages. The ids and files are
 * checked against docs/TEST_CATALOG.md and the files on disk by a unit test (U-035), so this list
 * cannot drift from the code.
 */
export const automated: InventoryEntry[] = [
  // Unit tests (Vitest)
  { id: "U-001", type: "unit", area: "site", runs: "push", file: roadmap, title: { en: "The committed roadmap file is valid", es: "El archivo del roadmap guardado es válido" } },
  { id: "U-002", type: "unit", area: "site", runs: "push", file: roadmap, title: { en: "Roadmap phase ids must be sequential", es: "Los ids de las fases del roadmap van en orden" } },
  { id: "U-003", type: "unit", area: "site", runs: "push", file: roadmap, title: { en: "Only one roadmap phase can be in progress", es: "Solo una fase del roadmap puede estar en curso" } },
  { id: "U-004", type: "unit", area: "site", runs: "push", file: roadmap, title: { en: "Unknown statuses and invalid dates are rejected", es: "Se rechazan estados desconocidos y fechas inválidas" } },
  { id: "U-005", type: "unit", area: "site", runs: "push", file: roadmap, title: { en: "Roadmap progress math and current phase", es: "Cálculo de avance del roadmap y fase actual" } },
  { id: "U-006", type: "unit", area: "dashboard", runs: "push", file: nav, title: { en: "Navigation slugs are unique and URL-safe", es: "Los slugs de la navegación son únicos y válidos en URL" } },
  { id: "U-007", type: "unit", area: "dashboard", runs: "push", file: nav, title: { en: "Every section points at a phase that exists", es: "Cada sección apunta a una fase que existe" } },
  { id: "U-008", type: "unit", area: "dashboard", runs: "push", file: nav, title: { en: "Links match the static export's trailing slashes", es: "Los enlaces terminan en diagonal como el sitio estático" } },
  { id: "U-009", type: "unit", area: "pipeline", runs: "push", file: "packages/results/src/index.test.ts", title: { en: "Result schemas accept valid checks and reject bad status, ids and timestamps", es: "Los esquemas de resultados aceptan revisiones válidas y rechazan estados, ids y fechas incorrectos" } },
  { id: "U-010", type: "unit", area: "pipeline", runs: "push", file: "packages/results/src/index.test.ts", title: { en: "Percentiles, pass rate and snapshot building", es: "Percentiles, tasa de aprobación y armado del resumen" } },
  { id: "U-011", type: "unit", area: "monitors", runs: "push", file: "packages/monitors/src/core.test.ts", title: { en: "A monitor check passes, fails on HTTP errors, non-JSON and slow answers, and records timeouts", es: "Una revisión pasa, falla con errores HTTP, respuestas no JSON o lentas, y registra tiempos agotados" } },
  { id: "U-012", type: "unit", area: "monitors", runs: "push", file: "packages/monitors/src/core.test.ts", title: { en: "Monitor requests send a generic user agent, no personal details", es: "Las peticiones envían un user agent genérico, sin datos personales" } },
  { id: "U-013", type: "unit", area: "monitors", runs: "push", file: monitorsUnit, title: { en: "USGS feed: contract, event count, freshness, event age", es: "Feed de USGS: contrato, número de eventos, frescura, antigüedad" } },
  { id: "U-014", type: "unit", area: "monitors", runs: "push", file: monitorsUnit, title: { en: "USD/MXN: contract, base currency, plausible band, rate date", es: "USD/MXN: contrato, moneda base, rango creíble, fecha del tipo de cambio" } },
  { id: "U-015", type: "unit", area: "monitors", runs: "push", file: monitorsUnit, title: { en: "Gold spot: contract, currency, staleness, band, price age", es: "Oro spot: contrato, moneda, vigencia, rango, antigüedad del precio" } },
  { id: "U-016", type: "unit", area: "monitors", runs: "push", file: monitorsUnit, title: { en: "Pokémon TCG: contract, card id, price present, price age", es: "Pokémon TCG: contrato, id de la carta, precio presente, antigüedad" } },
  { id: "U-017", type: "integration", area: "monitors", runs: "push", file: "packages/monitors/src/store.test.ts", title: { en: "Monitor history is capped, refuses other monitors' checks and round-trips through disk", es: "El historial tiene límite, rechaza revisiones de otros monitores y se guarda y lee del disco" } },
  { id: "U-018", type: "unit", area: "dashboard", runs: "push", file: "web/src/lib/monitors.test.ts", title: { en: "The dashboard only shows a monitor snapshot that matches the schema", es: "El dashboard solo muestra un resumen de monitores que cumple el esquema" } },
  { id: "U-019", type: "unit", area: "shop", runs: "push", file: "web/src/lib/demo-shop.test.ts", title: { en: "Lab Shop rules: search, stock limits, totals, coupon, shipping, checkout, order numbers", es: "Reglas de Lab Shop: búsqueda, límites de existencias, totales, cupón, envío, pago, números de pedido" } },
  { id: "U-020", type: "unit", area: "site", runs: "push", file: "web/src/lib/search.test.ts", title: { en: "Site search covers every section in both languages and ignores accents", es: "La búsqueda cubre cada sección en ambos idiomas e ignora acentos" } },
  { id: "U-021", type: "unit", area: "dashboard", runs: "push", file: "web/src/lib/theater.test.ts", title: { en: "Test Theater files are shown only when they match the schema; failures first", es: "Los archivos de Test Theater se muestran solo si cumplen el esquema; fallas primero" } },
  { id: "U-022", type: "unit", area: "pipeline", runs: "push", file: "packages/theater/src/convert.test.ts", title: { en: "A Playwright report becomes a Test Theater run with steps, errors and artifacts", es: "Un reporte de Playwright se vuelve una corrida de Test Theater con pasos, errores y artefactos" } },
  { id: "U-023", type: "integration", area: "pipeline", runs: "push", file: "packages/theater/src/publish.test.ts", title: { en: "Publishing a recording copies files on disk, keeps the newest runs and recovers a broken index", es: "Publicar una grabación copia archivos en disco, guarda las corridas más nuevas y repara un índice roto" } },
  { id: "U-024", type: "unit", area: "site", runs: "push", file: "web/src/lib/content/content.test.ts", title: { en: "Case studies as code load in both languages and stop the build when a field is missing", es: "Los casos de estudio como código cargan en ambos idiomas y detienen el build si falta un campo" } },
  { id: "U-026", type: "unit", area: "dashboard", runs: "push", file: "web/src/lib/theater.test.ts", title: { en: "Overview numbers come only from recorded runs", es: "Los números del resumen salen solo de corridas grabadas" } },
  { id: "U-027", type: "unit", area: "pipeline", runs: "push", file: "packages/evidence/src/convert.test.ts", title: { en: "Vitest and Playwright reports become CI evidence with counts, failures and their reasons", es: "Los reportes de Vitest y Playwright se vuelven evidencia del CI con conteos, fallas y sus razones" } },
  { id: "U-028", type: "unit", area: "dashboard", runs: "push", file: "web/src/lib/ci.test.ts", title: { en: "CI evidence loads only when it matches the schema; counts and links are formatted", es: "La evidencia del CI carga solo si cumple el esquema; conteos y enlaces formateados" } },
  { id: "U-029", type: "api", area: "dashboard", runs: "push", file: "runner/test/run.test.ts", title: { en: "Run it yourself API: off without keys, approved ids only, human check, rate limits, no secrets shown", es: "API de Pruébalo tú: apagada sin llaves, solo ids aprobados, verificación humana, límites, sin mostrar secretos" } },
  { id: "U-030", type: "unit", area: "dashboard", runs: "push", file: "web/src/lib/runner.test.ts", title: { en: "Run it yourself on the page offers the same tests as the function and explains refusals", es: "Pruébalo tú en la página ofrece las mismas pruebas que la función y explica rechazos" } },
  { id: "U-031", type: "unit", area: "shop", runs: "push", file: "web/src/lib/demo-account.test.ts", title: { en: "Lab Shop demo account: sign-in, wrong-password count and lock after three", es: "Cuenta demo de Lab Shop: inicio de sesión, conteo de intentos y bloqueo a los tres" } },
  { id: "U-032", type: "unit", area: "shop", runs: "push", file: "web/src/content/scenarios.test.ts", title: { en: "Every visitor test is a scenario once, and pnpm lab:run offers the same ids", es: "Cada prueba para visitantes es un escenario una vez, y pnpm lab:run ofrece los mismos ids" } },
  { id: "U-033", type: "unit", area: "learn", runs: "push", file: "web/src/content/learn/learn.test.ts", title: { en: "Walkthrough code is real, every question has one right answer, the exam grades by chapter", es: "El código del recorrido es real, cada pregunta tiene una respuesta correcta, el examen califica por capítulo" } },
  { id: "U-034", type: "unit", area: "learn", runs: "push", file: "web/src/content/learn/locators/locators.test.ts", title: { en: "The locator practice reads the locators its challenges use and explains what it cannot", es: "La práctica de localizadores lee los que usan sus retos y explica lo que no puede leer" } },
  { id: "U-035", type: "unit", area: "dashboard", runs: "push", file: "web/src/content/tests/inventory.test.ts", title: { en: "This inventory matches the test catalog and the files on disk; last results are read from CI", es: "Este inventario coincide con el catálogo de pruebas y los archivos; los últimos resultados salen del CI" } },

  // Integration tests (Vitest)
  { id: "I-001", type: "integration", area: "pipeline", runs: "push", file: "packages/evidence/src/cli.integration.test.ts", title: { en: "The real evidence script turns report files into a CI index the dashboard can read", es: "El script real de evidencia convierte archivos de reporte en un índice del CI que el dashboard puede leer" } },
  { id: "I-002", type: "integration", area: "shop", runs: "push", file: "web/src/lib/lab-shop.integration.test.ts", title: { en: "Lab Shop account, cart, coupon and checkout rules chained like the store, across reloads", es: "Cuenta, carrito, cupón y pago de Lab Shop encadenados como en la tienda, entre recargas" } },

  // End-to-end tests (Playwright, desktop Chromium and a Pixel 7 phone)
  { id: "E-001", type: "e2e", area: "site", runs: "push", file: spec("navigation"), match: ["introduces the lab and links to the dashboard"], title: { en: "The landing page introduces the lab and links to the dashboard", es: "La landing presenta el laboratorio y enlaza al dashboard" } },
  { id: "E-002", type: "e2e", area: "site", runs: "push", file: spec("navigation"), match: ["shows the real roadmap state"], title: { en: "The landing page shows the real roadmap state", es: "La landing muestra el estado real del roadmap" } },
  { id: "E-003", type: "e2e", area: "dashboard", runs: "push", file: spec("navigation"), match: ["never shows sample metrics"], title: { en: "The overview never shows sample metrics before real results exist", es: "El resumen nunca muestra métricas de ejemplo antes de que haya resultados" } },
  { id: "E-004", type: "e2e", area: "dashboard", runs: "push", file: spec("navigation"), match: ["opens from the navigation"], title: { en: "Each section opens from the navigation and is marked current", es: "Cada sección abre desde la navegación y queda marcada como actual" } },
  { id: "E-005", type: "e2e", area: "site", runs: "push", file: spec("navigation"), match: ["unknown pages show the 404 page"], title: { en: "Unknown pages return 404 with a helpful page", es: "Las páginas que no existen dan 404 con una página útil" } },
  { id: "M-001", type: "e2e", area: "dashboard", runs: "push", file: spec("monitors"), match: ["shows each monitor's status"], title: { en: "Monitor cards show status, value, pass rate and source", es: "Las tarjetas de monitores muestran estado, valor, tasa y fuente" } },
  { id: "M-002", type: "e2e", area: "dashboard", runs: "push", file: spec("monitors"), match: ["explains why a check failed"], title: { en: "A failing monitor check shows expected and actual values", es: "Una revisión fallida muestra el valor esperado y el real" } },
  { id: "M-003", type: "e2e", area: "dashboard", runs: "push", file: spec("monitors"), match: ["no results have been published yet"], title: { en: "Before the first monitor run the page says there are no results", es: "Antes de la primera revisión la página dice que no hay resultados" } },
  { id: "M-004", type: "e2e", area: "dashboard", runs: "push", file: spec("monitors"), match: ["breaks the schema"], title: { en: "A monitor file that breaks the schema is refused", es: "Se rechaza un archivo de monitores que rompe el esquema" } },
  { id: "M-005", type: "e2e", area: "dashboard", runs: "push", file: spec("monitors"), match: ["the overview lists each monitor"], title: { en: "The overview lists each monitor's latest status", es: "El resumen muestra el último estado de cada monitor" } },
  { id: "A-001", type: "accessibility", area: "site", runs: "push", file: spec("accessibility"), match: ["has no serious or critical axe violations ("], title: { en: "No serious or critical axe violations on key pages, light and dark", es: "Sin violaciones graves o críticas de axe en páginas clave, claro y oscuro" } },
  { id: "A-002", type: "accessibility", area: "site", runs: "push", file: spec("accessibility"), match: ["skip straight to the content"], title: { en: "The skip link is the first stop and moves to the content", es: "El enlace para saltar es la primera parada y lleva al contenido" } },
  { id: "A-003", type: "accessibility", area: "site", runs: "push", file: spec("accessibility"), match: ["the Spanish version has no serious"], title: { en: "The Spanish version has no serious or critical axe violations", es: "La versión en español no tiene violaciones graves o críticas de axe" } },
  { id: "V-001", type: "visual", area: "site", runs: "push", file: spec("visual"), match: ["screenshot:"], title: { en: "Full-page screenshots of the key pages, attached to the report", es: "Capturas de página completa de las páginas clave, adjuntas al reporte" } },
  { id: "P-001", type: "e2e", area: "site", runs: "push", file: spec("preferences"), match: ["between English and Spanish"], title: { en: "The language button switches the site and remembers the choice", es: "El botón de idioma cambia el sitio y recuerda la elección" } },
  { id: "P-002", type: "e2e", area: "site", runs: "push", file: spec("preferences"), match: ["opens in Spanish on the first visit"], title: { en: "A browser set to Spanish opens the site in Spanish", es: "Un navegador en español abre el sitio en español" } },
  { id: "P-003", type: "e2e", area: "site", runs: "push", file: spec("preferences"), match: ["follows the system theme"], title: { en: "The theme follows the system, then the button, and is remembered", es: "El tema sigue al sistema, luego al botón, y se recuerda" } },
  { id: "P-004", type: "e2e", area: "site", runs: "push", file: spec("preferences"), match: ["finds a page by name", "opens with Ctrl+K", "without accents"], title: { en: "Site search finds and opens a page, opens with Ctrl+K and ignores accents", es: "La búsqueda encuentra y abre una página, abre con Ctrl+K e ignora acentos" } },
  { id: "S-001", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["by search and category"], title: { en: "Lab Shop search, empty result and category filter", es: "Búsqueda de Lab Shop, resultado vacío y filtro por categoría" } },
  { id: "S-002", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["a sold-out product cannot be added"], title: { en: "A sold-out product cannot be added", es: "Un producto agotado no se puede agregar" } },
  { id: "S-003", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["stops at the stock limit"], title: { en: "The cart stops at the stock limit and survives a reload", es: "El carrito se detiene en las existencias y sigue al recargar" } },
  { id: "S-004", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["a full order"], title: { en: "A full order: totals, coupon, free shipping, checkout validation, confirmation", es: "Un pedido completo: totales, cupón, envío gratis, validación del pago, confirmación" } },
  { id: "S-005", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["the quantity menu"], title: { en: "The quantity menu updates the subtotal and the header count", es: "El menú de cantidad actualiza el subtotal y el contador" } },
  { id: "S-006", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["signs in with the demo account"], title: { en: "Sign in with the demo account, stay signed in after a reload, sign out", es: "Iniciar sesión con la cuenta demo, seguir así al recargar, cerrar sesión" } },
  { id: "S-007", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["a wrong password is refused"], title: { en: "An incomplete email is caught; a wrong password says how many tries are left", es: "Un correo incompleto se detecta; una contraseña incorrecta dice cuántos intentos quedan" } },
  { id: "S-008", type: "e2e", area: "shop", runs: "push", file: spec("shop"), match: ["three wrong passwords lock"], title: { en: "Three wrong passwords lock the sign-in until a reset", es: "Tres contraseñas incorrectas bloquean el inicio de sesión hasta reiniciar" } },
  { id: "L-001", type: "e2e", area: "shop", runs: "push", file: spec("lab"), match: ["every Lab Shop test is a scenario"], title: { en: "The Scenarios page lists all eight scenarios with steps and commands", es: "La página de escenarios muestra los ocho con pasos y comandos" } },
  { id: "L-002", type: "e2e", area: "shop", runs: "push", file: spec("lab"), match: ["Run on the site opens Run it yourself"], title: { en: "Run on the site opens Run it yourself with that scenario picked", es: "Correr en el sitio abre Pruébalo tú con ese escenario elegido" } },
  { id: "O-001", type: "e2e", area: "site", runs: "push", file: spec("orientation"), match: ["in plain words"], title: { en: "The landing page explains the lab in plain words", es: "La landing explica el laboratorio en palabras simples" } },
  { id: "O-002", type: "e2e", area: "dashboard", runs: "push", file: spec("orientation"), match: ["points a first-time visitor"], title: { en: "The overview points a first-time visitor to three places", es: "El resumen guía a quien llega por primera vez a tres lugares" } },
  { id: "Q-001", type: "e2e", area: "learn", runs: "push", file: spec("learn"), match: ["How a test works reads"], title: { en: "How a test works shows the sign-in test line by line and its quiz keeps score", es: "Cómo funciona una prueba muestra el login línea por línea y su quiz lleva el puntaje" } },
  { id: "Q-002", type: "e2e", area: "learn", runs: "push", file: spec("learn"), match: ["QA practice filters"], title: { en: "QA practice filters by chapter and explains a wrong answer", es: "La práctica de QA filtra por capítulo y explica una respuesta incorrecta" } },
  { id: "Q-003", type: "e2e", area: "learn", runs: "push", file: spec("learn"), match: ["grades an exam"], title: { en: "The level check grades by chapter, links what to review and keeps the result", es: "El examen de nivel califica por capítulo, enlaza qué repasar y guarda el resultado" } },
  { id: "Q-004", type: "e2e", area: "learn", runs: "push", file: spec("learn"), match: ["a timed exam grades itself"], title: { en: "A timed level check grades itself when the 30 minutes run out", es: "Un examen con tiempo se califica solo al acabar los 30 minutos" } },
  { id: "Q-005", type: "e2e", area: "learn", runs: "push", file: spec("locators"), match: ["the playground highlights"], title: { en: "The locator playground highlights matches and explains errors", es: "El área de localizadores resalta coincidencias y explica errores" } },
  { id: "Q-006", type: "e2e", area: "learn", runs: "push", file: spec("locators"), match: ["every challenge shows its answer"], title: { en: "Every locator challenge's answer solves it", es: "La respuesta de cada reto de localizadores lo resuelve" } },
  { id: "Q-007", type: "e2e", area: "learn", runs: "push", file: spec("locators"), match: ["the review quiz explains"], title: { en: "The locator review quiz explains a wrong answer", es: "El repaso de localizadores explica una respuesta incorrecta" } },
  { id: "R-001", type: "responsive", area: "site", runs: "push", file: spec("responsive"), match: ["responsive:"], title: { en: "Each approved page at phone, tablet and desktop sizes", es: "Cada página aprobada en tamaño de teléfono, tableta y escritorio" } },
  { id: "R-002", type: "responsive", area: "site", runs: "push", file: spec("responsive"), match: ["the URL guard"], title: { en: "The responsive check only opens this project's site", es: "La revisión responsive solo abre el sitio de este proyecto" } },
  { id: "T-001", type: "e2e", area: "dashboard", runs: "push", file: spec("theater"), match: ["opens on the newest run"], title: { en: "Test Theater opens on the newest run with the failing test first", es: "Test Theater abre la corrida más nueva con la prueba fallida primero" } },
  { id: "T-002", type: "e2e", area: "dashboard", runs: "push", file: spec("theater"), match: ["links each test's video and trace"], title: { en: "Each recorded test links its video and trace", es: "Cada prueba grabada enlaza su video y su trace" } },
  { id: "T-003", type: "accessibility", area: "dashboard", runs: "push", file: spec("theater"), match: ["axe violations with a run open"], title: { en: "Test Theater with a run open has no serious axe violations", es: "Test Theater con una corrida abierta no tiene violaciones graves de axe" } },
  { id: "T-004", type: "e2e", area: "dashboard", runs: "push", file: spec("theater"), match: ["nothing has been recorded yet"], title: { en: "Before the first recording the page says there are no runs", es: "Antes de la primera grabación la página dice que no hay corridas" } },
  { id: "T-005", type: "e2e", area: "dashboard", runs: "push", file: spec("theater"), match: ["the overview computes its numbers"], title: { en: "The overview computes its numbers from the recorded runs", es: "El resumen calcula sus números con las corridas grabadas" } },
  { id: "T-006", type: "e2e", area: "dashboard", runs: "push", file: spec("theater"), match: ["the test catalog lists each test"], title: { en: "Test cases lists each test of the latest run with its result", es: "Casos de prueba lista cada prueba de la última corrida con su resultado" } },
  { id: "T-007", type: "e2e", area: "dashboard", runs: "push", file: spec("ci"), match: ["Reports shows the newest run"], title: { en: "Reports shows the newest CI run with each suite and what failed", es: "Reportes muestra la corrida más nueva del CI con cada suite y lo que falló" } },
  { id: "T-008", type: "e2e", area: "dashboard", runs: "push", file: spec("ci"), match: ["Activity lists each run"], title: { en: "Activity lists each run on main, newest first", es: "Actividad lista cada corrida en main, la más nueva primero" } },
  { id: "Y-001", type: "e2e", area: "dashboard", runs: "push", file: spec("run-it-yourself"), match: ["while it is off"], title: { en: "While Run it yourself is off, it says so and offers the local command", es: "Mientras Pruébalo tú está apagado, lo dice y ofrece el comando local" } },
  { id: "Y-002", type: "e2e", area: "dashboard", runs: "push", file: spec("run-it-yourself"), match: ["sends only the chosen test id"], title: { en: "Run it yourself sends only the test id and a human-check token", es: "Pruébalo tú envía solo el id de la prueba y el token de verificación" } },
  { id: "Y-003", type: "e2e", area: "dashboard", runs: "push", file: spec("run-it-yourself"), match: ["explains a refusal"], title: { en: "A refusal is explained and links to the run already going", es: "Un rechazo se explica y enlaza a la corrida en curso" } },
  { id: "C-001", type: "e2e", area: "site", runs: "push", file: spec("content"), match: ["lists them and opens the full write-up"], title: { en: "The landing page lists the case studies and opens a write-up", es: "La landing lista los casos de estudio y abre uno completo" } },
  { id: "C-002", type: "e2e", area: "site", runs: "push", file: spec("content"), match: ["the write-up is in Spanish too"], title: { en: "A case study reads in Spanish and leads back to the landing page", es: "Un caso de estudio se lee en español y regresa a la landing" } },
  { id: "C-003", type: "e2e", area: "site", runs: "push", file: spec("content"), match: ["no longer carries case studies"], title: { en: "The top bar no longer links to case studies or a blog", es: "La barra superior ya no enlaza a casos de estudio ni a un blog" } },
  { id: "D-001", type: "e2e", area: "dashboard", runs: "push", file: spec("tests"), match: ["the overview counts every test"], title: { en: "The overview counts every test by type and shows the last CI result with each failure's reason", es: "El resumen cuenta cada prueba por tipo y muestra el último resultado del CI con la razón de cada falla" } },
  { id: "D-002", type: "e2e", area: "dashboard", runs: "push", file: spec("tests"), match: ["the test inventory filters"], title: { en: "The test inventory filters by type and shows each test's last result", es: "El inventario filtra por tipo y muestra el último resultado de cada prueba" } },
  { id: "D-003", type: "e2e", area: "dashboard", runs: "push", file: spec("tests"), match: ["manual tests can be marked"], title: { en: "Manual tests can be marked passed, failed or blocked, and the tally survives a reload", es: "Las pruebas manuales se marcan como pasó, falló o bloqueada, y el conteo sigue al recargar" } },

  // Scheduled API monitors
  { id: "MON-001", type: "api", area: "monitors", runs: "schedule", file: "packages/monitors/src/monitors/tcgdex.ts", title: { en: "Pokémon TCG price API: status, speed, contract, price age", es: "API de precios Pokémon TCG: estado, velocidad, contrato, antigüedad del precio" } },
  { id: "MON-002", type: "api", area: "monitors", runs: "schedule", file: "packages/monitors/src/monitors/usgs.ts", title: { en: "USGS earthquake API: status, speed, GeoJSON contract, freshness", es: "API de sismos de USGS: estado, velocidad, contrato GeoJSON, frescura" } },
  { id: "MON-003", type: "api", area: "monitors", runs: "schedule", file: "packages/monitors/src/monitors/xaus.ts", title: { en: "Gold spot API: status, speed, contract, plausible price", es: "API del oro spot: estado, velocidad, contrato, precio creíble" } },
  { id: "MON-004", type: "api", area: "monitors", runs: "schedule", file: "packages/monitors/src/monitors/frankfurter.ts", title: { en: "USD/MXN rate API: status, speed, contract, rate date", es: "API del tipo de cambio USD/MXN: estado, velocidad, contrato, fecha" } },
];

/** Manual cases as inventory entries, so the counts include them. */
export const manual: InventoryEntry[] = manualCases.map((test) => ({
  id: test.id,
  type: "manual",
  area: test.area,
  runs: "hand",
  file: test.page,
  title: test.title,
}));

export const inventory: InventoryEntry[] = [...automated, ...manual];

export type InventoryCounts = {
  total: number;
  automated: number;
  manual: number;
  byType: { type: TestType; count: number }[];
};

export function countInventory(entries: InventoryEntry[]): InventoryCounts {
  const byType = testTypes.map((type) => ({ type, count: entries.filter((entry) => entry.type === type).length }));
  const manualCount = entries.filter((entry) => entry.type === "manual").length;
  return { total: entries.length, automated: entries.length - manualCount, manual: manualCount, byType };
}

/** The CI suite a case's results land in, or none for scheduled and manual cases. */
export function suiteOf(entry: InventoryEntry): "unit" | "e2e" | null {
  if (entry.runs !== "push") return null;
  return entry.file.startsWith("tests/e2e/") ? "e2e" : "unit";
}
