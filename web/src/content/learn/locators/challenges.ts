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
    id: "css-adjacent",
    mode: "css",
    goal: {
      en: "Select the buttons that come right after a <p> that is a direct child of a .card.",
      es: "Selecciona los botones que van justo después de un <p> que es hijo directo de una .card.",
    },
    target: ".card > p + button",
    answer: ".card > p + button",
    why: {
      en: "> is “direct child” and + is “the very next sibling”, and the button is what gets selected. The Express card has a <span> before its button, so it does not match.",
      es: "> es “hijo directo” y + es “el hermano inmediato siguiente”, y lo que se selecciona es el botón. La tarjeta Express tiene un <span> antes de su botón, así que no coincide.",
    },
  },
  {
    id: "css-class-word",
    mode: "css",
    goal: {
      en: "Select the card whose class list has the word active. The Express card is inactive and must not match.",
      es: "Selecciona la tarjeta cuya lista de clases tiene la palabra active. La tarjeta Express es inactive y no debe coincidir.",
    },
    target: ".card.active",
    answer: 'div[class~="active"]',
    why: {
      en: '~= looks for active as a whole word in the class list. Try div[class*="active"]: *= matches any part of the value, so it catches inactive too.',
      es: '~= busca active como palabra completa en la lista de clases. Prueba div[class*="active"]: *= acepta cualquier parte del valor, así que también atrapa inactive.',
    },
  },
  {
    id: "css-not",
    mode: "css",
    goal: {
      en: "Inside .cards, select the buttons that are neither disabled nor .secondary.",
      es: "Dentro de .cards, selecciona los botones que no estén deshabilitados ni sean .secondary.",
    },
    target: ".card.active button",
    answer: ".cards button:not([disabled]):not(.secondary)",
    why: {
      en: "Each :not() removes one kind of button, and chaining them removes both. Send later is disabled and Send and exit is .secondary, so only Send is left.",
      es: "Cada :not() descarta un tipo de botón, y al encadenarlos se descartan los dos. Send later está deshabilitado y Send and exit es .secondary, así que solo queda Send.",
    },
  },
  {
    id: "css-nth-of-type",
    mode: "css",
    goal: {
      en: "Select the second <p> in .steps, the one that says Pay.",
      es: "Selecciona el segundo <p> de .steps, el que dice Pay.",
    },
    target: ".steps p:last-child",
    answer: ".steps p:nth-of-type(2)",
    why: {
      en: "nth-of-type counts only the <p> siblings. Try .steps p:nth-child(2): it picks Pick a plan, because the <h3> is the first child and that <p> is the second.",
      es: "nth-of-type cuenta solo los hermanos <p>. Prueba .steps p:nth-child(2): elige Pick a plan, porque el <h3> es el primer hijo y ese <p> es el segundo.",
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
    id: "xpath-last-cell",
    mode: "xpath",
    goal: {
      en: "Select the last cell of the row whose first cell is A-1002.",
      es: "Selecciona la última celda de la fila cuya primera celda es A-1002.",
    },
    target: "tbody tr:nth-child(2) td:last-child",
    answer: "//tr[td[1]='A-1002']/td[last()]",
    why: {
      en: "td[1]='A-1002' keeps the row whose first cell's text is exactly A-1002, and /td[last()] takes that row's last cell, whatever the number of columns.",
      es: "td[1]='A-1002' se queda con la fila cuya primera celda tiene exactamente el texto A-1002, y /td[last()] toma la última celda de esa fila, sin importar cuántas columnas haya.",
    },
  },
  {
    id: "xpath-nearest-ancestor",
    mode: "xpath",
    goal: {
      en: "Start at the Settings link and select the closest element that contains it.",
      es: "Empieza en el enlace Settings y selecciona el elemento más cercano que lo contiene.",
    },
    target: ".menu .group",
    answer: "//a[text()='Settings']/ancestor::*[1]",
    why: {
      en: "ancestor:: counts outward from the link: [1] is the nearest (the .group div) and [last()] the outermost (html). The parent:: axis, or .., reaches the same element.",
      es: "ancestor:: cuenta desde el enlace hacia afuera: [1] es el más cercano (el div .group) y [last()] el más externo (html). El eje parent::, o .., llega al mismo elemento.",
    },
  },
  {
    id: "xpath-ignore-case",
    mode: "xpath",
    goal: {
      en: "Find the Save changes button by searching for save changes in lowercase, so the case of the label does not matter.",
      es: "Encuentra el botón Save changes buscando save changes en minúsculas, para que no importen las mayúsculas del texto.",
    },
    target: '[data-testid="save"]',
    answer: "//button[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'save changes')]",
    why: {
      en: "Browsers run XPath 1.0, which has no lower-case(). translate() swaps each capital for its lowercase letter, then contains() compares.",
      es: "Los navegadores usan XPath 1.0, que no tiene lower-case(). translate() cambia cada mayúscula por su minúscula y luego contains() compara.",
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
  {
    id: "pw-exact",
    mode: "playwright",
    goal: {
      en: "Click the Send button by its name, without also matching Send and exit or Send later.",
      es: "Haz clic en el botón Send por su nombre, sin que también coincidan Send and exit ni Send later.",
    },
    target: ".card.active button",
    answer: "page.getByRole('button', { name: 'Send', exact: true }).click()",
    why: {
      en: "By default name matches part of the text, so 'Send' finds three buttons and click() fails with a strict mode violation. exact: true asks for the whole name, case included.",
      es: "Por defecto name acepta una parte del texto, así que 'Send' encuentra tres botones y click() falla con un strict mode violation. exact: true pide el nombre completo, con mayúsculas.",
    },
  },
];
