import type { Text } from "@/lib/i18n";
import type { QuizQuestion } from "./quiz";

/**
 * The sign-in test read one line at a time. Every `code` value is copied from the file it names,
 * and a unit test checks that it is still there, so this page cannot drift from the real test.
 */
export type WalkthroughStep = {
  file: "tests/e2e/specs/shop.spec.ts" | "tests/e2e/pages/shop.ts";
  code: string;
  screen: Text;
  why: Text;
};

export const walkthroughTitle: Text = {
  en: "a shopper signs in with the demo account",
  es: "un cliente inicia sesión con la cuenta de demostración",
};

export const walkthrough: WalkthroughStep[] = [
  {
    file: "tests/e2e/specs/shop.spec.ts",
    code: 'await page.getByRole("link", { name: "Sign in" }).click();',
    screen: {
      en: "The browser clicks the Sign in link in the shop's header.",
      es: "El navegador hace clic en el enlace Sign in del encabezado de la tienda.",
    },
    why: {
      en: "The test finds the link by its role and the words on it, the way a person or a screen reader does. A redesign that changes colors or CSS classes does not break it.",
      es: "La prueba encuentra el enlace por su rol y las palabras que muestra, como lo haría una persona o un lector de pantalla. Un rediseño que cambie colores o clases CSS no la rompe.",
    },
  },
  {
    file: "tests/e2e/specs/shop.spec.ts",
    code: 'await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();',
    screen: {
      en: "Nothing moves. The test waits until the page's main title says Sign in.",
      es: "Nada se mueve. La prueba espera hasta que el título principal de la página diga Sign in.",
    },
    why: {
      en: "This is an assertion: a check that must hold for the test to go on. expect retries for a few seconds, so a slow page does not fail by accident, and a wrong page does fail.",
      es: "Esto es una aserción: una revisión que debe cumplirse para que la prueba siga. expect reintenta por unos segundos, así que una página lenta no falla por accidente y una página equivocada sí falla.",
    },
  },
  {
    file: "tests/e2e/specs/shop.spec.ts",
    code: "const { email, password } = await signIn.demoCredentials();",
    screen: {
      en: "The test reads the demo email and password printed on the page.",
      es: "La prueba lee el correo y la contraseña de demostración que están impresos en la página.",
    },
    why: {
      en: "signIn is a page object: a class that keeps everything about one page in one place. If the page changes, only the page object needs an update, not every test.",
      es: "signIn es un page object: una clase que guarda todo lo de una página en un solo lugar. Si la página cambia, solo se actualiza el page object, no cada prueba.",
    },
  },
  {
    file: "tests/e2e/pages/shop.ts",
    code: "await this.email.fill(email);",
    screen: {
      en: "The Email field fills in with the demo address.",
      es: "El campo Email se llena con la dirección de demostración.",
    },
    why: {
      en: "this.email is the field found by its label, Email. Finding fields by their label also checks that the form is labelled for people who use a screen reader.",
      es: "this.email es el campo encontrado por su etiqueta, Email. Buscar campos por su etiqueta también revisa que el formulario esté etiquetado para quien usa lector de pantalla.",
    },
  },
  {
    file: "tests/e2e/pages/shop.ts",
    code: 'await this.form.getByRole("button", { name: "Sign in" }).click();',
    screen: {
      en: "The browser presses the form's Sign in button.",
      es: "El navegador presiona el botón Sign in del formulario.",
    },
    why: {
      en: "The search stays inside the form. The header also has a Sign in link, so looking only in the form makes sure the test presses the right one.",
      es: "La búsqueda se queda dentro del formulario. El encabezado también tiene un enlace Sign in, así que buscar solo en el formulario asegura que la prueba presione el correcto.",
    },
  },
  {
    file: "tests/e2e/specs/shop.spec.ts",
    code: "await expect(page).toHaveURL(/\\/demo\\/$/);",
    screen: {
      en: "The store sends the shopper back to the shop's front page.",
      es: "La tienda regresa al cliente a la página principal de la tienda.",
    },
    why: {
      en: "Checking the address proves the sign-in finished and the store moved on. A test that only clicked, with no check, would pass even if nothing happened.",
      es: "Revisar la dirección demuestra que el inicio de sesión terminó y la tienda avanzó. Una prueba que solo hiciera clics, sin revisar nada, pasaría aunque no pasara nada.",
    },
  },
  {
    file: "tests/e2e/specs/shop.spec.ts",
    code: "await page.reload();",
    screen: {
      en: "The page reloads, and the header still shows Account instead of Sign in.",
      es: "La página se recarga, y el encabezado sigue mostrando Account en lugar de Sign in.",
    },
    why: {
      en: "A real shopper reloads pages. This step proves the sign-in is saved in the browser and does not vanish on a reload.",
      es: "Un cliente real recarga páginas. Este paso demuestra que el inicio de sesión queda guardado en el navegador y no desaparece al recargar.",
    },
  },
];

export const walkthroughQuiz: QuizQuestion[] = [
  {
    id: "role-locator",
    prompt: {
      en: "Why does the test find the Sign in link by its role and name instead of a CSS class?",
      es: "¿Por qué la prueba encuentra el enlace Sign in por su rol y nombre en lugar de una clase CSS?",
    },
    options: [
      { en: "It runs faster than a CSS selector.", es: "Corre más rápido que un selector CSS." },
      {
        en: "It finds the element the way a person does, so a visual redesign does not break the test.",
        es: "Encuentra el elemento como lo hace una persona, así que un rediseño visual no rompe la prueba.",
      },
      { en: "Playwright cannot read CSS classes.", es: "Playwright no puede leer clases CSS." },
      { en: "Links have no CSS classes.", es: "Los enlaces no tienen clases CSS." },
    ],
    answer: 1,
    explanation: {
      en: "Role and name are what a person or a screen reader sees. Classes are styling details that change often, so tests that depend on them break for no real reason.",
      es: "El rol y el nombre son lo que ve una persona o un lector de pantalla. Las clases son detalles de estilo que cambian seguido, así que las pruebas que dependen de ellas se rompen sin un motivo real.",
    },
  },
  {
    id: "assertion-fails",
    prompt: {
      en: "What happens if the page's title never says Sign in?",
      es: "¿Qué pasa si el título de la página nunca dice Sign in?",
    },
    options: [
      { en: "The test skips that line and keeps going.", es: "La prueba se salta esa línea y sigue." },
      { en: "The test waits forever.", es: "La prueba espera para siempre." },
      {
        en: "expect retries for a few seconds, then fails the test with a message, a screenshot and the trace.",
        es: "expect reintenta unos segundos y luego falla la prueba con un mensaje, una captura y el trace.",
      },
      { en: "Playwright fixes the page title.", es: "Playwright corrige el título de la página." },
    ],
    answer: 2,
    explanation: {
      en: "Web assertions wait up to a timeout (5 seconds by default) and then fail. The report keeps what the page looked like, which is how you find out why.",
      es: "Las aserciones web esperan hasta un límite (5 segundos por defecto) y luego fallan. El reporte guarda cómo se veía la página, y así averiguas por qué.",
    },
  },
  {
    id: "page-object",
    prompt: { en: "What is signIn in this test?", es: "¿Qué es signIn en esta prueba?" },
    options: [
      { en: "A test account stored in a database.", es: "Una cuenta de prueba guardada en una base de datos." },
      {
        en: "A page object that keeps the sign-in page's fields and actions in one place.",
        es: "Un page object que guarda los campos y acciones de la página de inicio de sesión en un solo lugar.",
      },
      { en: "A built-in Playwright command.", es: "Un comando que ya trae Playwright." },
      { en: "The name of the browser.", es: "El nombre del navegador." },
    ],
    answer: 1,
    explanation: {
      en: "SignInPage lives in tests/e2e/pages/shop.ts. Tests call its methods, so a change to the page means one edit, not one per test.",
      es: "SignInPage vive en tests/e2e/pages/shop.ts. Las pruebas llaman a sus métodos, así que un cambio en la página significa una sola edición, no una por prueba.",
    },
  },
  {
    id: "reload",
    prompt: { en: "Why does the test reload the page?", es: "¿Por qué la prueba recarga la página?" },
    options: [
      { en: "To make the test slower and safer.", es: "Para que la prueba sea más lenta y segura." },
      { en: "Because the first load always fails.", es: "Porque la primera carga siempre falla." },
      {
        en: "To prove the sign-in is kept after a reload, like it would be for a real shopper.",
        es: "Para demostrar que la sesión se mantiene después de recargar, como pasaría con un cliente real.",
      },
      { en: "To clear the cart.", es: "Para vaciar el carrito." },
    ],
    answer: 2,
    explanation: {
      en: "Good tests copy what real people do. A sign-in that vanished on reload would be a real bug, and only a step like this one catches it.",
      es: "Las buenas pruebas copian lo que hace la gente real. Una sesión que desapareciera al recargar sería un bug real, y solo un paso como este lo atrapa.",
    },
  },
];
