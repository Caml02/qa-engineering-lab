import type { Mode } from "@/lib/locators";
import type { Text } from "@/lib/i18n";

/**
 * Locator challenges on the practice page. A challenge is solved when the visitor's locator finds
 * exactly the elements that `target` (a CSS selector on the sandbox) finds, and, for a Playwright
 * action, when that action would not fail. `answer` is one correct solution, shown after a try.
 */
export type Challenge = { id: string; mode: Mode; goal: Text; target: string; answer: string; why: Text };

export const challenges: Challenge[] = [
  {
    id: "css-email",
    mode: "css",
    goal: {
      en: "Select the email field by combining its tag, its type attribute and its input-lg class.",
      es: "Selecciona el campo de correo combinando su etiqueta, su atributo type y su clase input-lg.",
    },
    target: "#pg-email",
    answer: 'input[type="email"].input-lg',
    why: {
      en: "Tag, attribute and class that describe the same element go together with no space and no >. A space means “somewhere inside” and > means “direct child”, so .input-lg > email looks for an <email> element inside the field.",
      es: "Etiqueta, atributo y clase que describen el mismo elemento van pegados, sin espacio ni >. Un espacio significa “en algún lugar dentro” y > significa “hijo directo”, así que .input-lg > email busca una etiqueta <email> dentro del campo.",
    },
  },
  {
    id: "css-descendant",
    mode: "css",
    goal: {
      en: "Select every .item link inside the .menu, at any depth.",
      es: "Selecciona todos los enlaces .item dentro de .menu, a cualquier profundidad.",
    },
    target: ".menu .item",
    answer: ".menu .item",
    why: {
      en: "The space is the descendant combinator: children, grandchildren and deeper. Settings sits inside a .group div, so it is a grandchild of .menu and still matches.",
      es: "El espacio es el combinador de descendientes: hijos, nietos y más abajo. Settings está dentro de un div .group, así que es nieto de .menu y aun así coincide.",
    },
  },
  {
    id: "css-child",
    mode: "css",
    goal: {
      en: "Now select only the .item that is a direct child of .menu.",
      es: "Ahora selecciona solo el .item que es hijo directo de .menu.",
    },
    target: ".menu > .item",
    answer: ".menu > .item",
    why: {
      en: "> only goes one level down. Home is a direct child of .menu; Settings is one level deeper, so it no longer matches.",
      es: "> solo baja un nivel. Home es hijo directo de .menu; Settings está un nivel más abajo, así que ya no coincide.",
    },
  },
  {
    id: "xpath-text",
    mode: "xpath",
    goal: {
      en: "Select the button whose text contains “Save changes”.",
      es: "Selecciona el botón cuyo texto contiene “Save changes”.",
    },
    target: '[data-testid="save"]',
    answer: "//button[contains(text(), 'Save changes')]",
    why: {
      en: "In XPath a condition goes inside square brackets, and contains(text(), '…') checks that the element's text includes a piece of text. //button(starts-with=…) is not XPath syntax.",
      es: "En XPath una condición va dentro de corchetes, y contains(text(), '…') revisa que el texto del elemento incluya un fragmento. //button(starts-with=…) no es sintaxis de XPath.",
    },
  },
  {
    id: "xpath-row-button",
    mode: "xpath",
    goal: {
      en: "Select the Cancel button in the row of order A-1002, using the order number, not the row's position.",
      es: "Selecciona el botón Cancel de la fila del pedido A-1002, usando el número de pedido y no la posición de la fila.",
    },
    target: "tbody tr:nth-child(2) button",
    answer: "//tr[td[text()='A-1002']]//button",
    why: {
      en: "A path like //tr[2]//button clicks whatever order happens to be second. Anchoring on the order number keeps the test on A-1002 even if the table is sorted differently.",
      es: "Una ruta como //tr[2]//button hace clic en el pedido que esté en segundo lugar. Anclarse al número de pedido mantiene la prueba en A-1002 aunque la tabla se ordene distinto.",
    },
  },
  {
    id: "xpath-ancestor",
    mode: "xpath",
    goal: {
      en: "Start at the cell with the text Luis and go up to its whole row.",
      es: "Empieza en la celda con el texto Luis y sube hasta su fila completa.",
    },
    target: "tbody tr:nth-child(2)",
    answer: "//td[text()='Luis']/ancestor::tr",
    why: {
      en: "XPath can walk up to parents and ancestors (.. or ancestor::) and across to siblings. Plain CSS selectors only walk down, unless you use :has().",
      es: "XPath puede subir a padres y ancestros (.. o ancestor::) y moverse a los hermanos. Los selectores CSS normales solo bajan, a menos que uses :has().",
    },
  },
  {
    id: "pw-label",
    mode: "playwright",
    goal: {
      en: "Find the password field the way a user does: by its label.",
      es: "Encuentra el campo de contraseña como lo hace un usuario: por su etiqueta.",
    },
    target: "#pg-password",
    answer: "page.getByLabel('Password')",
    why: {
      en: "getByLabel works because <label for=\"pg-password\"> is tied to the field's id. It follows how people and screen readers connect a label to its field, so it survives class and layout changes.",
      es: "getByLabel funciona porque <label for=\"pg-password\"> está ligado al id del campo. Sigue la forma en que las personas y los lectores de pantalla asocian la etiqueta con su campo, así que resiste cambios de clases y de diseño.",
    },
  },
  {
    id: "pw-testid",
    mode: "playwright",
    goal: {
      en: "Find the Save changes button by its test id.",
      es: "Encuentra el botón Save changes por su test id.",
    },
    target: '[data-testid="save"]',
    answer: "page.getByTestId('save')",
    why: {
      en: "data-testid is there only for tests, so a redesign that changes btn-primary to another class does not break the locator.",
      es: "data-testid existe solo para las pruebas, así que un rediseño que cambie btn-primary por otra clase no rompe el localizador.",
    },
  },
  {
    id: "pw-row",
    mode: "playwright",
    goal: {
      en: "Click Cancel only on order A-1002: filter the rows by their text, then find the button inside that row.",
      es: "Haz clic en Cancel solo en el pedido A-1002: filtra las filas por su texto y luego busca el botón dentro de esa fila.",
    },
    target: "tbody tr:nth-child(2) button",
    answer: "page.getByTestId('order-row').filter({ hasText: 'A-1002' }).getByRole('button', { name: 'Cancel' }).click()",
    why: {
      en: "Filtering the row first and searching inside it ties the click to the order, not to the button's position, so a change in the table's order cannot make the test cancel the wrong order.",
      es: "Filtrar primero la fila y buscar dentro de ella liga el clic al pedido y no a la posición del botón, así que un cambio en el orden de la tabla no puede hacer que la prueba cancele el pedido equivocado.",
    },
  },
  {
    id: "pw-strict",
    mode: "playwright",
    goal: {
      en: "page.getByRole('button', { name: 'Cancel' }).click() fails in strict mode. Fix it so it clicks Cancel on order A-1001 only, without first() or nth().",
      es: "page.getByRole('button', { name: 'Cancel' }).click() falla en modo estricto. Corrígelo para que haga clic en Cancel solo del pedido A-1001, sin first() ni nth().",
    },
    target: "tbody tr:nth-child(1) button",
    answer: "page.getByRole('row', { name: 'A-1001' }).getByRole('button', { name: 'Cancel' }).click()",
    why: {
      en: "An action needs exactly one element. With three Cancel buttons, Playwright stops with a strict mode violation instead of guessing. Narrowing by the row's name says which one you mean; first() would hide the problem.",
      es: "Una acción necesita exactamente un elemento. Con tres botones Cancel, Playwright se detiene con una violación de modo estricto en vez de adivinar. Acotar por el nombre de la fila dice cuál quieres; first() solo escondería el problema.",
    },
  },
];
