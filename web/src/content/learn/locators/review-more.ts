import type { QuizQuestion } from "../quiz";

/*
 * Review blocks 2 and 3: Shadow DOM, frames, filters and selectors, then pseudo-classes, exact
 * matches, stable tests and advanced XPath. Based on questions Cristian collected, checked against
 * the Playwright docs and the CSS and XPath 1.0 specs, with wrong options and explanations written
 * for this lab.
 */

export const shadowFramesFilters: QuizQuestion[] = [
  {
    id: "loc-shadow-dom",
    prompt: {
      en: "A field sits inside an open shadow root (#shadow-root (open)). What do Playwright's CSS locators do by default?",
      es: "Un campo está dentro de un shadow root abierto (#shadow-root (open)). ¿Qué hacen por defecto los localizadores CSS de Playwright?",
    },
    options: [
      { en: "They stop at the shadow root, so you need a >>> combinator.", es: "Se detienen en el shadow root, así que necesitas un combinador >>>." },
      { en: "They only work after you switch into the shadow root, like a frame.", es: "Solo funcionan después de entrar al shadow root, como en un frame." },
      { en: "They reach into open shadow roots with no special syntax.", es: "Entran a los shadow roots abiertos sin ninguna sintaxis especial." },
      { en: "They reach into open and closed shadow roots alike.", es: "Entran igual a los shadow roots abiertos y cerrados." },
    ],
    answer: 2,
    explanation: {
      en: "Playwright's locators pierce open shadow roots, CSS and getBy… alike. Two exceptions: XPath does not go into shadow roots, and closed shadow roots stay closed.",
      es: "Los localizadores de Playwright atraviesan los shadow roots abiertos, tanto CSS como getBy…. Dos excepciones: XPath no entra a los shadow roots, y los shadow roots cerrados siguen cerrados.",
    },
  },
  {
    id: "loc-hastext-vs-text",
    prompt: {
      en: "A button keeps its label in a child: <button><span>Delete</span></button>. How do locator('button').filter({ hasText: 'Delete' }) and //button[contains(text(), 'Delete')] differ?",
      es: "Un botón guarda su texto en un hijo: <button><span>Eliminar</span></button>. ¿En qué se diferencian locator('button').filter({ hasText: 'Eliminar' }) y //button[contains(text(), 'Eliminar')]?",
    },
    options: [
      { en: "Both match it, because text() also reads child elements.", es: "Los dos lo encuentran, porque text() también lee los elementos hijos." },
      {
        en: "hasText reads the text of the button and everything inside it; text() only reads the button's own text nodes, so the XPath misses it.",
        es: "hasText lee el texto del botón y de todo lo que tiene adentro; text() solo lee los nodos de texto propios del botón, así que el XPath no lo encuentra.",
      },
      { en: "hasText needs the exact text, while contains() matches part of it.", es: "hasText exige el texto exacto, mientras que contains() acepta una parte." },
      { en: "The XPath matches it and hasText does not, because the text is in a child.", es: "El XPath lo encuentra y hasText no, porque el texto está en un hijo." },
    ],
    answer: 1,
    explanation: {
      en: "hasText matches text anywhere inside the element, child elements included, ignoring case. In XPath, text() is only the element's own text nodes. To read all the text inside, use the dot: //button[contains(., 'Delete')].",
      es: "hasText busca el texto en cualquier parte dentro del elemento, hijos incluidos, sin importar mayúsculas. En XPath, text() son solo los nodos de texto propios del elemento. Para leer todo el texto de adentro, usa el punto: //button[contains(., 'Eliminar')].",
    },
  },
  {
    id: "loc-iframe",
    prompt: {
      en: 'A text field is inside <iframe id="checkout-frame">. How do you reach it in Playwright?',
      es: 'Un campo de texto está dentro de <iframe id="checkout-frame">. ¿Cómo llegas a él en Playwright?',
    },
    options: [
      { en: "page.locator('#checkout-frame input'), since CSS goes through frames.", es: "page.locator('#checkout-frame input'), porque CSS atraviesa los frames." },
      { en: "page.getByRole('textbox'), since page locators search every frame.", es: "page.getByRole('textbox'), porque los localizadores de la página buscan en todos los frames." },
      { en: "Wait a fixed time for the frame, then use document.querySelector.", es: "Esperar un tiempo fijo al frame y luego usar document.querySelector." },
      { en: "page.frameLocator('#checkout-frame').getByRole('textbox')", es: "page.frameLocator('#checkout-frame').getByRole('textbox')" },
    ],
    answer: 3,
    explanation: {
      en: "An iframe holds a separate document, so locators that start from the page do not look inside it. frameLocator() enters the frame and keeps auto-waiting; page.locator('#checkout-frame').contentFrame() is its newer form.",
      es: "Un iframe carga un documento aparte, así que los localizadores que parten de la página no buscan adentro. frameLocator() entra al frame y conserva la espera automática; page.locator('#checkout-frame').contentFrame() es su forma más nueva.",
    },
  },
  {
    id: "loc-css-adjacent",
    prompt: { en: "What does .card > p + button select?", es: "¿Qué selecciona .card > p + button?" },
    options: [
      {
        en: "A <button> that comes right after a <p>, where that <p> is a direct child of .card.",
        es: "Un <button> que va justo después de un <p>, cuando ese <p> es hijo directo de .card.",
      },
      { en: "Every <p> and every <button> inside .card.", es: "Todos los <p> y todos los <button> dentro de .card." },
      { en: "A <p> that comes right after a <button> inside .card.", es: "Un <p> que va justo después de un <button> dentro de .card." },
      { en: "Any <button> in .card with a <p> somewhere before it.", es: "Cualquier <button> de .card que tenga un <p> en algún lugar antes." },
    ],
    answer: 0,
    explanation: {
      en: "> means direct child and + means the very next sibling, and the last part is what gets selected. For “any later sibling” CSS uses ~ instead of +. There is a challenge for it on the practice page.",
      es: "> significa hijo directo y + significa el hermano inmediato siguiente, y lo que se selecciona es la última parte. Para “cualquier hermano posterior” CSS usa ~ en lugar de +. Hay un reto para esto en la página de práctica.",
    },
  },
  {
    id: "loc-filter-has",
    prompt: {
      en: "What does page.locator('.row').filter({ has: page.getByText('Paid') }).getByRole('button') find?",
      es: "¿Qué encuentra page.locator('.row').filter({ has: page.getByText('Pagado') }).getByRole('button')?",
    },
    options: [
      { en: "Every button on the page whose text is Paid.", es: "Todos los botones de la página cuyo texto es Pagado." },
      { en: "The text Paid first, then whatever button is next to it on the page.", es: "Primero el texto Pagado y luego el botón que esté junto a él en la página." },
      {
        en: "The .row elements that contain the text Paid, then the button inside those rows.",
        es: "Las filas .row que contienen el texto Pagado y luego el botón dentro de esas filas.",
      },
      { en: "Nothing: has only accepts CSS strings.", es: "Nada: has solo acepta textos CSS." },
    ],
    answer: 2,
    explanation: {
      en: "has keeps the outer elements that contain a match of the inner locator, searched inside each of them. The getByRole after it only looks inside the rows that are left.",
      es: "has se queda con los elementos de afuera que contienen una coincidencia del localizador interno, buscada dentro de cada uno. El getByRole que sigue solo busca dentro de las filas que quedaron.",
    },
  },
  {
    id: "loc-attr-word",
    prompt: {
      en: 'How do div[class~="active"] and div[class*="active"] differ?',
      es: '¿En qué se diferencian div[class~="active"] y div[class*="active"]?',
    },
    options: [
      { en: "They don't: both match the class active.", es: "En nada: los dos coinciden con la clase active." },
      {
        en: '~= needs active as a whole word in the class list; *= matches any part of the value, so it also matches class="inactive".',
        es: '~= exige active como palabra completa en la lista de clases; *= acepta cualquier parte del valor, así que también coincide con class="inactive".',
      },
      { en: "~= matches any part of the value; *= needs the whole word.", es: "~= acepta cualquier parte del valor; *= exige la palabra completa." },
      { en: "~= matches classes that start with active; *= those that end with it.", es: "~= coincide con clases que empiezan con active; *= con las que terminan así." },
    ],
    answer: 1,
    explanation: {
      en: "~= splits the value on spaces and looks for that exact word. *= looks for the letters anywhere, which is how it picks up inactive by mistake. ^= and $= are “starts with” and “ends with”.",
      es: "~= separa el valor por espacios y busca esa palabra exacta. *= busca las letras en cualquier lugar, y por eso atrapa inactive por error. ^= y $= son “empieza con” y “termina con”.",
    },
  },
  {
    id: "loc-xpath-group",
    prompt: {
      en: 'Which XPath selects the <input> inside the <div class="form-group"> that holds a <label> with exactly the text Email?',
      es: '¿Qué XPath selecciona el <input> dentro del <div class="form-group"> que tiene un <label> con el texto exacto Correo?',
    },
    options: [
      { en: "//label[text()='Email']//input", es: "//label[text()='Correo']//input" },
      { en: "//div[@class='form-group']/label[text()='Email']/input", es: "//div[@class='form-group']/label[text()='Correo']/input" },
      { en: "//input[label='Email']", es: "//input[label='Correo']" },
      { en: "//div[@class='form-group' and .//label[text()='Email']]//input", es: "//div[@class='form-group' and .//label[text()='Correo']]//input" },
    ],
    answer: 3,
    explanation: {
      en: "The condition in [ ] picks the right div, and .// inside it means “anywhere below this div”. The input is the label's sibling, not its child, so paths through the label miss it. @class='form-group' only matches when that is the whole class value.",
      es: "La condición en [ ] elige el div correcto, y .// adentro significa “en cualquier lugar debajo de este div”. El input es hermano del label, no su hijo, así que las rutas que pasan por el label no lo encuentran. @class='form-group' solo coincide si esa es toda la clase.",
    },
  },
  {
    id: "loc-count-vs-tohavecount",
    prompt: {
      en: "A list loads its items over time. How do await locator.count() and await expect(locator).toHaveCount(3) differ?",
      es: "Una lista carga sus elementos poco a poco. ¿En qué se diferencian await locator.count() y await expect(locator).toHaveCount(3)?",
    },
    options: [
      {
        en: "count() returns how many there are right now; toHaveCount(3) retries until there are 3 or the timeout runs out.",
        es: "count() devuelve cuántos hay en ese momento; toHaveCount(3) reintenta hasta que haya 3 o se acabe el tiempo límite.",
      },
      { en: "Both retry until the number stops changing.", es: "Los dos reintentan hasta que el número deja de cambiar." },
      { en: "count() waits for at least one element; toHaveCount() does not wait.", es: "count() espera al menos un elemento; toHaveCount() no espera." },
      { en: "toHaveCount() only counts visible elements; count() also counts hidden ones.", es: "toHaveCount() solo cuenta los visibles; count() también cuenta los ocultos." },
    ],
    answer: 0,
    explanation: {
      en: "Web-first assertions such as toHaveCount retry. count() is a single reading, so expect(await locator.count()).toBe(3) can fail while the list is still loading.",
      es: "Las aserciones web-first como toHaveCount reintentan. count() es una sola lectura, así que expect(await locator.count()).toBe(3) puede fallar mientras la lista sigue cargando.",
    },
  },
  {
    id: "loc-strict-hidden",
    prompt: {
      en: "button.save matches a hidden button (display: none) and a visible one. What does page.locator('button.save').click() do?",
      es: "button.save coincide con un botón oculto (display: none) y uno visible. ¿Qué hace page.locator('button.save').click()?",
    },
    options: [
      { en: "It clicks the visible one, since hidden elements are skipped.", es: "Hace clic en el visible, porque se saltan los ocultos." },
      {
        en: "It throws a strict mode violation: the locator matches 2 elements, hidden ones included.",
        es: "Lanza un strict mode violation: el localizador coincide con 2 elementos, ocultos incluidos.",
      },
      { en: "It clicks the first one on the page, hidden or not.", es: "Hace clic en el primero de la página, oculto o no." },
      { en: "It waits until the hidden one becomes visible.", es: "Espera a que el oculto se vuelva visible." },
    ],
    answer: 1,
    explanation: {
      en: "Strict mode counts every element the locator matches, visible or not. Narrow it to what people see, with a more specific locator or, in recent Playwright versions, filter({ visible: true }).",
      es: "El strict mode cuenta todos los elementos que coinciden, visibles o no. Acótalo a lo que la gente ve, con un localizador más específico o, en versiones recientes de Playwright, con filter({ visible: true }).",
    },
  },
  {
    id: "loc-ancestor-index",
    prompt: {
      en: "A <button> sits inside several nested <div> elements. What does //button/ancestor::div[1] select?",
      es: "Un <button> está dentro de varios <div> anidados. ¿Qué selecciona //button/ancestor::div[1]?",
    },
    options: [
      { en: "The outermost div, closest to the root.", es: "El div más externo, el más cercano a la raíz." },
      { en: "Every div above the button.", es: "Todos los div arriba del botón." },
      { en: "The div closest to the button.", es: "El div más cercano al botón." },
      { en: "The first div of the whole page.", es: "El primer div de toda la página." },
    ],
    answer: 2,
    explanation: {
      en: "ancestor:: is a reverse axis, so positions count outward from the button: [1] is the nearest and [last()] the outermost. There is a challenge for it on the practice page.",
      es: "ancestor:: es un eje inverso, así que las posiciones se cuentan desde el botón hacia afuera: [1] es el más cercano y [last()] el más externo. Hay un reto para esto en la página de práctica.",
    },
  },
];

export const stableAndAdvanced: QuizQuestion[] = [
  {
    id: "loc-css-not",
    prompt: {
      en: "Which CSS selector matches every <button> that is neither disabled nor .secondary?",
      es: "¿Qué selector CSS coincide con todo <button> que no esté deshabilitado ni tenga la clase .secondary?",
    },
    options: [
      { en: "button:not([disabled]).secondary", es: "button:not([disabled]).secondary" },
      { en: "button:not(disabled):not(secondary)", es: "button:not(disabled):not(secondary)" },
      { en: "button:not([disabled]) .secondary", es: "button:not([disabled]) .secondary" },
      { en: "button:not([disabled]):not(.secondary)", es: "button:not([disabled]):not(.secondary)" },
    ],
    answer: 3,
    explanation: {
      en: "Each :not() removes one kind of button from the same element, so chaining them excludes both. Modern browsers also accept button:not([disabled], .secondary). Without [ ] and the dot, disabled and secondary would be tag names.",
      es: "Cada :not() descarta un tipo de botón sobre el mismo elemento, así que encadenarlos excluye los dos. Los navegadores modernos también aceptan button:not([disabled], .secondary). Sin [ ] y sin el punto, disabled y secondary serían nombres de etiqueta.",
    },
  },
  {
    id: "loc-exact",
    prompt: {
      en: "What does exact: true add to page.getByRole('button', { name: 'Send', exact: true })?",
      es: "¿Qué agrega exact: true en page.getByRole('button', { name: 'Enviar', exact: true })?",
    },
    options: [
      {
        en: "The name must be the whole text with the same case, so “Send and exit” and “send” no longer match.",
        es: "El nombre tiene que ser el texto completo con las mismas mayúsculas, así que “Enviar y salir” y “enviar” ya no coinciden.",
      },
      { en: "The click waits longer for the button.", es: "El clic espera más tiempo al botón." },
      { en: "Hidden buttons match too.", es: "También coinciden los botones ocultos." },
      { en: "The match ignores case.", es: "La coincidencia ignora mayúsculas." },
    ],
    answer: 0,
    explanation: {
      en: "By default name matches part of the text and ignores case. exact: true asks for the whole text, case included; spaces at the ends are still trimmed. There is a challenge for it on the practice page.",
      es: "Por defecto name acepta una parte del texto e ignora mayúsculas. exact: true pide el texto completo, con mayúsculas; los espacios de los extremos se siguen recortando. Hay un reto para esto en la página de práctica.",
    },
  },
  {
    id: "loc-xpath-ignore-case",
    prompt: {
      en: "Browsers run XPath 1.0. How do you find a <button> whose text contains save in any case?",
      es: "Los navegadores usan XPath 1.0. ¿Cómo encuentras un <button> cuyo texto contiene guardar, sin importar mayúsculas?",
    },
    options: [
      { en: "//button[contains(lower-case(.), 'save')]", es: "//button[contains(lower-case(.), 'guardar')]" },
      { en: "//button[contains(., 'save', 'i')]", es: "//button[contains(., 'guardar', 'i')]" },
      {
        en: "//button[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'save')]",
        es: "//button[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'guardar')]",
      },
      { en: "//button[matches(., 'save', 'i')]", es: "//button[matches(., 'guardar', 'i')]" },
    ],
    answer: 2,
    explanation: {
      en: "lower-case() and matches() are XPath 2.0, which browsers do not run. translate() swaps each capital for its lowercase letter, then contains() compares. Playwright's getByRole and getByText already ignore case unless you ask for exact.",
      es: "lower-case() y matches() son de XPath 2.0, que los navegadores no ejecutan. translate() cambia cada mayúscula por su minúscula y luego contains() compara. getByRole y getByText de Playwright ya ignoran mayúsculas salvo que pidas exact.",
    },
  },
  {
    id: "loc-nth",
    prompt: {
      en: "A <div> holds an <h3> followed by two <p> elements. What do p:nth-child(2) and p:nth-of-type(2) select?",
      es: "Un <div> tiene un <h3> seguido de dos <p>. ¿Qué seleccionan p:nth-child(2) y p:nth-of-type(2)?",
    },
    options: [
      { en: "Both select the second <p>.", es: "Los dos seleccionan el segundo <p>." },
      {
        en: "p:nth-child(2) selects the first <p>, the second child overall; p:nth-of-type(2) selects the second <p>.",
        es: "p:nth-child(2) selecciona el primer <p>, que es el segundo hijo en total; p:nth-of-type(2) selecciona el segundo <p>.",
      },
      { en: "p:nth-child(2) selects nothing, because the <h3> comes first.", es: "p:nth-child(2) no selecciona nada, porque el <h3> va primero." },
      { en: "p:nth-of-type(2) selects the <h3>.", es: "p:nth-of-type(2) selecciona el <h3>." },
    ],
    answer: 1,
    explanation: {
      en: "nth-child counts every sibling, whatever its tag, and then checks that it is a <p>. nth-of-type counts only the <p> siblings. The practice page has the same layout to try.",
      es: "nth-child cuenta todos los hermanos, sin importar la etiqueta, y luego revisa que sea un <p>. nth-of-type cuenta solo los hermanos <p>. La página de práctica tiene la misma estructura para probarlo.",
    },
  },
  {
    id: "loc-fixed-wait",
    prompt: {
      en: "What is wrong with page.waitForTimeout(3000) before using a locator?",
      es: "¿Qué tiene de malo page.waitForTimeout(3000) antes de usar un localizador?",
    },
    options: [
      { en: "Nothing: it is the recommended way to wait for a page.", es: "Nada: es la forma recomendada de esperar una página." },
      { en: "It turns off strict mode for the next locator.", es: "Apaga el strict mode para el siguiente localizador." },
      { en: "It only works in Chromium.", es: "Solo funciona en Chromium." },
      {
        en: "The test is slow when the app is fast, and still fails when the app takes longer than 3 seconds.",
        es: "La prueba es lenta cuando la app es rápida, y aun así falla cuando la app tarda más de 3 segundos.",
      },
    ],
    answer: 3,
    explanation: {
      en: "A fixed wait is a guess. Locators and web-first assertions wait for the real condition instead, up to a timeout. Playwright's docs keep waitForTimeout for debugging.",
      es: "Una espera fija es una adivinanza. Los localizadores y las aserciones web-first esperan la condición real, hasta un tiempo límite. La documentación de Playwright deja waitForTimeout para depurar.",
    },
  },
  {
    id: "loc-has-text-pseudo",
    prompt: {
      en: 'In Playwright\'s CSS, how do button:has-text("Accept") and button:text-is("Accept") differ?',
      es: 'En el CSS de Playwright, ¿en qué se diferencian button:has-text("Aceptar") y button:text-is("Aceptar")?',
    },
    options: [
      {
        en: ":has-text() matches a button with Accept anywhere inside, ignoring case; :text-is() needs the text to be exactly Accept, case included.",
        es: ":has-text() coincide con un botón que tenga Aceptar en cualquier parte, sin importar mayúsculas; :text-is() exige que el texto sea exactamente Aceptar, con mayúsculas.",
      },
      { en: "They are the same; :text-is() is just the older name.", es: "Son lo mismo; :text-is() es solo el nombre viejo." },
      { en: ":has-text() is exact and :text-is() matches part of the text.", es: ":has-text() es exacto y :text-is() acepta una parte del texto." },
      { en: "Both are standard CSS and work in document.querySelector.", es: "Los dos son CSS estándar y funcionan en document.querySelector." },
    ],
    answer: 0,
    explanation: {
      en: "Both are Playwright additions, not standard CSS. Playwright now suggests getByText() and filter({ hasText }) for the same jobs; getByText('Accept', { exact: true }) is the exact form.",
      es: "Los dos son agregados de Playwright, no CSS estándar. Playwright hoy sugiere getByText() y filter({ hasText }) para lo mismo; getByText('Aceptar', { exact: true }) es la forma exacta.",
    },
  },
  {
    id: "loc-aria-describedby",
    prompt: {
      en: 'An <input> points to its error with aria-describedby="email-error". Why check the error through that link instead of a <span class="red-text">?',
      es: 'Un <input> apunta a su error con aria-describedby="email-error". ¿Por qué revisar el error por ese vínculo y no por un <span class="red-text">?',
    },
    options: [
      { en: "Classes load faster than attributes.", es: "Las clases cargan más rápido que los atributos." },
      { en: "It is the only way to read the error's text.", es: "Es la única forma de leer el texto del error." },
      {
        en: "It checks that the message is there and tied to the field, the way a screen reader reads it, and it survives a CSS redesign.",
        es: "Revisa que el mensaje esté y que esté ligado al campo, como lo lee un lector de pantalla, y aguanta un rediseño de CSS.",
      },
      { en: "aria-describedby makes the field required.", es: "aria-describedby vuelve obligatorio el campo." },
    ],
    answer: 2,
    explanation: {
      en: "That link is what assistive technology reads along with the field. Playwright can assert it directly with expect(field).toHaveAccessibleDescription(…).",
      es: "Ese vínculo es lo que la tecnología de asistencia lee junto con el campo. Playwright puede comprobarlo directo con expect(campo).toHaveAccessibleDescription(…).",
    },
  },
  {
    id: "loc-or",
    prompt: {
      en: "After signing in, either a welcome text or a terms dialog appears. Which locator waits for whichever shows up?",
      es: "Después de iniciar sesión aparece un texto de bienvenida o un diálogo de términos. ¿Qué localizador espera al que aparezca?",
    },
    options: [
      { en: "page.getByText('Welcome') || page.getByRole('dialog')", es: "page.getByText('Bienvenido') || page.getByRole('dialog')" },
      { en: "page.getByText('Welcome').or(page.getByRole('dialog'))", es: "page.getByText('Bienvenido').or(page.getByRole('dialog'))" },
      { en: "page.locator('Welcome, dialog')", es: "page.locator('Bienvenido, dialog')" },
      { en: "page.getByText('Welcome').filter({ or: page.getByRole('dialog') })", es: "page.getByText('Bienvenido').filter({ or: page.getByRole('dialog') })" },
    ],
    answer: 1,
    explanation: {
      en: "locator.or() matches elements from either locator. If both can show at once it matches two, so add .first() before an action or toBeVisible() to avoid a strict mode violation. || only picks the first locator object and never looks at the page.",
      es: "locator.or() coincide con elementos de cualquiera de los dos. Si pueden aparecer ambos a la vez coincide con dos, así que agrega .first() antes de una acción o de toBeVisible() para evitar un strict mode violation. || solo elige el primer objeto localizador y nunca mira la página.",
    },
  },
  {
    id: "loc-last-race",
    prompt: {
      en: "A list keeps adding buttons from an API. What can go wrong with page.locator('button').last()?",
      es: "Una lista sigue agregando botones desde una API. ¿Qué puede salir mal con page.locator('button').last()?",
    },
    options: [
      { en: "Nothing: last() waits for the list to finish loading.", es: "Nada: last() espera a que la lista termine de cargar." },
      { en: "last() always throws a strict mode violation.", es: "last() siempre lanza un strict mode violation." },
      { en: "last() counts from the top of the page.", es: "last() cuenta desde arriba de la página." },
      {
        en: "It can act on the button that was last before loading ended, so the test hits the wrong one now and then.",
        es: "Puede actuar sobre el botón que era el último antes de que terminara la carga, así que la prueba a veces le da al equivocado.",
      },
    ],
    answer: 3,
    explanation: {
      en: "last() is a position, and the position moves while the list grows. Wait for the loading to finish, for example with toHaveCount, or locate the button by its text or its row.",
      es: "last() es una posición, y la posición se mueve mientras la lista crece. Espera a que termine la carga, por ejemplo con toHaveCount, o ubica el botón por su texto o su fila.",
    },
  },
  {
    id: "loc-xpath-last-cell",
    prompt: { en: "What does //tr[td[1]='SKU-99']/td[last()] select?", es: "¿Qué selecciona //tr[td[1]='SKU-99']/td[last()]?" },
    options: [
      { en: "The last <td> of the row whose first cell is exactly SKU-99.", es: "El último <td> de la fila cuya primera celda es exactamente SKU-99." },
      { en: "The first <td> of every row that contains SKU-99.", es: "El primer <td> de cada fila que contiene SKU-99." },
      { en: "The last row of the table.", es: "La última fila de la tabla." },
      { en: "Every cell that contains SKU-99.", es: "Todas las celdas que contienen SKU-99." },
    ],
    answer: 0,
    explanation: {
      en: "td[1]='SKU-99' keeps the rows whose first cell's text is exactly SKU-99, and /td[last()] takes the last cell of those rows. Try the same idea on the orders table in the challenges.",
      es: "td[1]='SKU-99' se queda con las filas cuya primera celda tiene exactamente el texto SKU-99, y /td[last()] toma la última celda de esas filas. Prueba la misma idea en la tabla de pedidos, en los retos.",
    },
  },
];
