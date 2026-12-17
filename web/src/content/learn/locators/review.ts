import type { Text } from "@/lib/i18n";
import type { QuizQuestion } from "../quiz";
import { shadowFramesFilters, stableAndAdvanced } from "./review-more";

/** Block 1, locator basics: CSS, XPath and Playwright. Written for this lab. */
const basics: QuizQuestion[] = [
  {
    id: "loc-row-filter",
    prompt: {
      en: "A table lists orders, each row with its own Cancel button. What is the most stable way to click Cancel for one order?",
      es: "Una tabla lista pedidos, cada fila con su propio botón Cancelar. ¿Cuál es la forma más estable de hacer clic en Cancelar de un pedido?",
    },
    options: [
      {
        en: "Filter the row by its text or id first, then find the button inside that row.",
        es: "Filtrar primero la fila por su texto o identificador y luego buscar el botón dentro de esa fila.",
      },
      { en: "Click the nth Cancel button on the page.", es: "Hacer clic en el enésimo botón Cancelar de la página." },
      { en: "Use an absolute XPath from the html element.", es: "Usar un XPath absoluto desde el elemento html." },
      { en: "Click the last Cancel button.", es: "Hacer clic en el último botón Cancelar." },
    ],
    answer: 0,
    explanation: {
      en: "Tying the click to the order means a change in the table's order cannot make the test click the wrong one.",
      es: "Ligar el clic al pedido evita que un cambio en el orden de la tabla haga clic en el pedido equivocado.",
    },
  },
  {
    id: "loc-css-combined",
    prompt: {
      en: 'Which CSS selector matches <input class="form-control input-lg" type="email">?',
      es: '¿Qué selector CSS coincide con <input class="form-control input-lg" type="email">?',
    },
    options: [
      { en: 'input[type="email"].input-lg', es: 'input[type="email"].input-lg' },
      { en: ".input-lg > email", es: ".input-lg > email" },
      { en: "input .input-lg", es: "input .input-lg" },
      { en: "email.input-lg", es: "email.input-lg" },
    ],
    answer: 0,
    explanation: {
      en: "Tag, attribute and class of the same element are written together with no space or >. email is neither a tag nor a class here, and a space or > would look for another element inside.",
      es: "Etiqueta, atributo y clase del mismo elemento se escriben pegados, sin espacio ni >. email no es etiqueta ni clase aquí, y un espacio o > buscaría otro elemento adentro.",
    },
  },
  {
    id: "loc-xpath-vs-css",
    prompt: {
      en: "What can XPath do that plain CSS selectors cannot?",
      es: "¿Qué puede hacer XPath que los selectores CSS normales no?",
    },
    options: [
      {
        en: "Go up to parents and ancestors, and find siblings by their content.",
        es: "Subir a padres y ancestros, y buscar hermanos según su contenido.",
      },
      { en: "Select elements by class.", es: "Seleccionar elementos por clase." },
      { en: "Select elements by id.", es: "Seleccionar elementos por id." },
      { en: "Run faster in every browser.", es: "Correr más rápido en todos los navegadores." },
    ],
    answer: 0,
    explanation: {
      en: "XPath has axes such as parent, ancestor and following-sibling, and text functions such as contains(). CSS walks down the tree (except with :has()).",
      es: "XPath tiene ejes como parent, ancestor y following-sibling, y funciones de texto como contains(). CSS recorre el árbol hacia abajo (salvo con :has()).",
    },
  },
  {
    id: "loc-testid",
    prompt: {
      en: "A redesign changes a button's classes but keeps its data-testid. What happens to a test that uses getByTestId?",
      es: "Un rediseño cambia las clases de un botón pero conserva su data-testid. ¿Qué pasa con una prueba que usa getByTestId?",
    },
    options: [
      { en: "It still finds the button.", es: "Sigue encontrando el botón." },
      { en: "It fails because the classes changed.", es: "Falla porque cambiaron las clases." },
      { en: "It finds every button on the page.", es: "Encuentra todos los botones de la página." },
      { en: "It needs a new data-testid.", es: "Necesita un data-testid nuevo." },
    ],
    answer: 0,
    explanation: {
      en: "A test id exists only for tests, so visual changes do not touch it.",
      es: "Un test id existe solo para las pruebas, así que los cambios visuales no lo tocan.",
    },
  },
  {
    id: "loc-descendant-child",
    prompt: {
      en: "What is the difference between .menu .item and .menu > .item?",
      es: "¿Cuál es la diferencia entre .menu .item y .menu > .item?",
    },
    options: [
      {
        en: ".menu .item matches any .item inside .menu at any depth; > only matches direct children.",
        es: ".menu .item coincide con cualquier .item dentro de .menu a cualquier nivel; > solo con hijos directos.",
      },
      { en: "They are the same.", es: "Son iguales." },
      {
        en: ".menu .item looks for a .menu inside an .item.",
        es: ".menu .item busca un .menu dentro de un .item.",
      },
      { en: "> means the next sibling.", es: "> significa el siguiente hermano." },
    ],
    answer: 0,
    explanation: {
      en: "The space reaches children, grandchildren and deeper; > stops at one level. The next sibling is +.",
      es: "El espacio llega a hijos, nietos y más abajo; > se queda en un nivel. El siguiente hermano es +.",
    },
  },
  {
    id: "loc-positional",
    prompt: {
      en: "What is the main risk of a long positional XPath such as //div[4]/div[2]/span[1]?",
      es: "¿Cuál es el riesgo principal de un XPath posicional largo como //div[4]/div[2]/span[1]?",
    },
    options: [
      {
        en: "It breaks when a wrapper is added or removed, even if the target is unchanged.",
        es: "Se rompe si se agrega o quita un contenedor intermedio, aunque el objetivo siga igual.",
      },
      { en: "Browsers do not support it.", es: "Los navegadores no lo soportan." },
      { en: "It can only select one element.", es: "Solo puede seleccionar un elemento." },
      { en: "It ignores text.", es: "Ignora el texto." },
    ],
    answer: 0,
    explanation: {
      en: "It describes where the element sits, not what it is, so any change in the layout moves it.",
      es: "Describe dónde está el elemento, no qué es, así que cualquier cambio de estructura lo mueve.",
    },
  },
  {
    id: "loc-label",
    prompt: {
      en: "Why locate an <input> by its associated <label>?",
      es: "¿Por qué localizar un <input> por su <label> asociado?",
    },
    options: [
      {
        en: "It matches how users and assistive technology connect the label to the field.",
        es: "Refleja cómo el usuario y las tecnologías de asistencia asocian la etiqueta con el campo.",
      },
      {
        en: "It stops the browser from sending the field's value.",
        es: "Evita que el navegador envíe el valor del campo.",
      },
      { en: "It makes the field required.", es: "Hace el campo obligatorio." },
      { en: "It is the only locator Playwright allows for inputs.", es: "Es el único localizador que Playwright permite para campos." },
    ],
    answer: 0,
    explanation: {
      en: "getByLabel('Username') works when <label for=\"username\"> is tied to <input id=\"username\">. It also checks that the form is accessible.",
      es: "getByLabel('Usuario') funciona cuando <label for=\"username\"> está ligado a <input id=\"username\">. Además revisa que el formulario sea accesible.",
    },
  },
  {
    id: "loc-strict",
    prompt: {
      en: "A locator matches 3 elements and the test calls .click(). What does Playwright do?",
      es: "Un localizador coincide con 3 elementos y la prueba llama a .click(). ¿Qué hace Playwright?",
    },
    options: [
      {
        en: "It throws a strict mode violation because the locator is ambiguous.",
        es: "Lanza un error de modo estricto (strict mode violation) porque el localizador es ambiguo.",
      },
      { en: "It clicks the first one.", es: "Hace clic en el primero." },
      { en: "It clicks all three.", es: "Hace clic en los tres." },
      { en: "It picks one at random.", es: "Elige uno al azar." },
    ],
    answer: 0,
    explanation: {
      en: "Actions need exactly one element. Make the locator specific; reach for first() or nth() only when the order really is what you mean.",
      es: "Las acciones necesitan exactamente un elemento. Haz el localizador específico; usa first() o nth() solo cuando el orden de verdad es lo que quieres.",
    },
  },
  {
    id: "loc-xpath-contains",
    prompt: {
      en: "Which XPath selects a <button> whose text contains “Save changes”?",
      es: "¿Qué XPath selecciona un <button> cuyo texto contiene “Guardar cambios”?",
    },
    options: [
      { en: "//button[contains(text(), 'Save changes')]", es: "//button[contains(text(), 'Guardar cambios')]" },
      { en: "//button(starts-with='Save changes')", es: "//button(starts-with='Guardar cambios')" },
      { en: "button:contains('Save changes')", es: "button:contains('Guardar cambios')" },
      { en: "//button.text('Save changes')", es: "//button.text('Guardar cambios')" },
    ],
    answer: 0,
    explanation: {
      en: "Conditions go inside [ ], and contains() is the standard XPath function for “includes this text”. :contains() is not standard CSS. text() only reads the button's own first text node; if the label could sit in a child such as a <span>, contains(., 'Save changes') reads all of it.",
      es: "Las condiciones van dentro de [ ], y contains() es la función estándar de XPath para “incluye este texto”. :contains() no es CSS estándar. text() solo lee el primer nodo de texto propio del botón; si el texto puede estar en un hijo como un <span>, contains(., 'Guardar cambios') lo lee todo.",
    },
  },
  {
    id: "loc-auto-wait",
    prompt: {
      en: "A button appears a moment after a request finishes. What do Playwright actions such as click() do?",
      es: "Un botón aparece un momento después de que termina una petición. ¿Qué hacen las acciones de Playwright como click()?",
    },
    options: [
      {
        en: "They wait for the element to be there and ready before acting, up to a timeout.",
        es: "Esperan automáticamente a que el elemento exista y esté listo antes de actuar, hasta un tiempo límite.",
      },
      { en: "They fail at once if it is not there.", es: "Fallan de inmediato si no está." },
      { en: "They need a fixed sleep before them.", es: "Necesitan una espera fija antes." },
      { en: "They reload the page until it appears.", es: "Recargan la página hasta que aparece." },
    ],
    answer: 0,
    explanation: {
      en: "Auto-waiting checks that the element is attached, visible, stable, enabled and receives events. Fixed sleeps make tests slow and flaky.",
      es: "La espera automática revisa que el elemento esté presente, visible, estable, habilitado y que reciba eventos. Las esperas fijas hacen las pruebas lentas e inestables.",
    },
  },
];

/** Moves a question's right option to `position`, so the right answer is not always first. */
function answerAt(question: QuizQuestion, position: number): QuizQuestion {
  const right = question.options[question.answer];
  const others = question.options.filter((_, i) => i !== question.answer);
  const options = [...others.slice(0, position), right, ...others.slice(position)];
  return { ...question, options, answer: position };
}

const positions = [0, 2, 1, 3, 2, 0, 3, 1, 2, 1];

export type ReviewBlock = { id: string; title: Text; questions: QuizQuestion[] };

/** The locator review: 30 questions in three blocks of ten. */
export const locatorReviewBlocks: ReviewBlock[] = [
  {
    id: "locators",
    title: { en: "Block 1: locator basics, CSS and XPath", es: "Bloque 1: fundamentos de localizadores, CSS y XPath" },
    questions: basics.map((q, i) => answerAt(q, positions[i % positions.length])),
  },
  {
    id: "locators-2",
    title: { en: "Block 2: Shadow DOM, iframes, filters and selectors", es: "Bloque 2: Shadow DOM, iframes, filtros y selectores" },
    questions: shadowFramesFilters,
  },
  {
    id: "locators-3",
    title: {
      en: "Block 3: pseudo-classes, exact matches, stable tests and advanced XPath",
      es: "Bloque 3: pseudoclases, coincidencia exacta, pruebas estables y XPath avanzado",
    },
    questions: stableAndAdvanced,
  },
];

export const locatorReview: QuizQuestion[] = locatorReviewBlocks.flatMap((block) => block.questions);
