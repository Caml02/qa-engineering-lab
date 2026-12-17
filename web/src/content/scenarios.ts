import type { Text } from "@/lib/i18n";
import type { VisitorTestId } from "@/lib/runner";

/**
 * How each Lab Shop test is shown on the dashboard's Lab page: what it proves, the steps it
 * takes (the same test.step blocks as tests/e2e/specs/shop.spec.ts, in plain words) and the
 * page where a person can try the same thing by hand. Every visitor test has one.
 */
export type Scenario = {
  id: VisitorTestId;
  group: "account" | "shopping" | "checkout";
  checks: Text;
  steps: Text[];
  tryPath: string;
};

export const scenarioGroups: { id: Scenario["group"]; title: Text }[] = [
  { id: "account", title: { en: "Sign-in", es: "Inicio de sesión" } },
  { id: "shopping", title: { en: "Shopping", es: "Compras" } },
  { id: "checkout", title: { en: "Checkout", es: "Pago" } },
];

export const scenarios: Scenario[] = [
  {
    id: "sign-in",
    group: "account",
    tryPath: "/demo/login/",
    checks: {
      en: "The demo account signs in, stays signed in and signs out.",
      es: "La cuenta de demostración entra, sigue dentro y sale.",
    },
    steps: [
      {
        en: "Open the sign-in page from the shop",
        es: "Abrir el inicio de sesión desde la tienda",
      },
      {
        en: "Sign in with the demo account shown on the page",
        es: "Entrar con la cuenta de demostración que muestra la página",
      },
      {
        en: "The header shows the account, even after a reload",
        es: "El encabezado muestra la cuenta, incluso al recargar",
      },
      {
        en: "Signing out returns to a signed-out header",
        es: "Al cerrar sesión el encabezado vuelve a como estaba",
      },
    ],
  },
  {
    id: "wrong-password",
    group: "account",
    tryPath: "/demo/login/",
    checks: {
      en: "A bad email or password is refused with a clear message.",
      es: "Un correo o contraseña incorrectos se rechazan con un mensaje claro.",
    },
    steps: [
      {
        en: "An incomplete email is caught before it counts as a try",
        es: "Un correo incompleto se detecta antes de contar como intento",
      },
      {
        en: "A wrong password says 2 tries are left",
        es: "Una contraseña incorrecta avisa que quedan 2 intentos",
      },
    ],
  },
  {
    id: "lockout",
    group: "account",
    tryPath: "/demo/login/",
    checks: {
      en: "Three wrong passwords in a row lock the sign-in.",
      es: "Tres contraseñas incorrectas seguidas bloquean el acceso.",
    },
    steps: [
      {
        en: "Three wrong passwords lock the form",
        es: "Tres contraseñas incorrectas bloquean el formulario",
      },
      { en: "The lock survives a reload", es: "El bloqueo sigue al recargar" },
      {
        en: "After the demo lock is reset, the right password works",
        es: "Al quitar el bloqueo de la demo, la contraseña correcta funciona",
      },
    ],
  },
  {
    id: "search",
    group: "shopping",
    tryPath: "/demo/",
    checks: {
      en: "Search and category filters narrow the product list.",
      es: "La búsqueda y las categorías filtran la lista de productos.",
    },
    steps: [
      { en: "All six products are listed", es: "Se listan los seis productos" },
      {
        en: "Searching 'lamp' leaves only the Locator Lamp",
        es: "Buscar 'lamp' deja solo la Locator Lamp",
      },
      {
        en: "A search with no match says so",
        es: "Una búsqueda sin resultados lo dice",
      },
      {
        en: "The Stationery filter shows two products",
        es: "El filtro Papelería muestra dos productos",
      },
    ],
  },
  {
    id: "sold-out",
    group: "shopping",
    tryPath: "/demo/",
    checks: {
      en: "A product with no stock cannot be added.",
      es: "Un producto sin stock no se puede agregar.",
    },
    steps: [
      {
        en: "The hoodie says Out of stock and its button is disabled",
        es: "La sudadera dice Agotado y su botón está desactivado",
      },
    ],
  },
  {
    id: "stock-limit",
    group: "shopping",
    tryPath: "/demo/",
    checks: {
      en: "The cart never holds more than the stock.",
      es: "El carrito nunca tiene más que el stock.",
    },
    steps: [
      {
        en: "Add the Flaky Test Net until its 4 in stock run out",
        es: "Agregar la Flaky Test Net hasta agotar sus 4 piezas",
      },
      { en: "The cart survives a reload", es: "El carrito sigue al recargar" },
    ],
  },
  {
    id: "quantity-menu",
    group: "shopping",
    tryPath: "/demo/cart/",
    checks: {
      en: "Changing a quantity updates the subtotal and the header.",
      es: "Cambiar una cantidad actualiza el subtotal y el encabezado.",
    },
    steps: [
      {
        en: "Set the notebook to 5: $45.00 and 5 items",
        es: "Poner la libreta en 5: $45.00 y 5 artículos",
      },
    ],
  },
  {
    id: "full-order",
    group: "checkout",
    tryPath: "/demo/",
    checks: {
      en: "A whole order: coupon, shipping rules and form validation.",
      es: "Un pedido completo: cupón, reglas de envío y validación del formulario.",
    },
    steps: [
      {
        en: "The cart shows $67.00 with free shipping",
        es: "El carrito muestra $67.00 con envío gratis",
      },
      {
        en: "An unknown coupon is refused, QA10 takes 10% off",
        es: "Un cupón desconocido se rechaza, QA10 descuenta 10%",
      },
      {
        en: "Under $50, shipping costs $5.00",
        es: "Debajo de $50 el envío cuesta $5.00",
      },
      {
        en: "Checkout points at each invalid field, then places the order",
        es: "El checkout señala cada campo inválido y luego hace el pedido",
      },
    ],
  },
];
