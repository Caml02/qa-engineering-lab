import data from "@/content/demo/products.json";
import type { Text } from "./i18n";

export type Product = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  description: string;
  /** The same description in Spanish. Product names stay as they are in both languages. */
  descriptionEs: string;
};

export type CartLine = { productId: string; quantity: number };

export const products: Product[] = data.products;
export const categories = [...new Set(products.map((product) => product.category))].sort();

const categoryNames: Record<string, string> = { Apparel: "Ropa", Desk: "Escritorio", Stationery: "Papelería", Tools: "Herramientas" };

export function categoryText(category: string): Text {
  return { en: category, es: categoryNames[category] ?? category };
}

/** Most of one product a single order may hold. */
export const MAX_QUANTITY = 5;
/** Orders at or above this subtotal (after discount) ship free. */
export const FREE_SHIPPING_CENTS = 5000;
export const SHIPPING_CENTS = 500;
/** The one coupon the demo accepts: 10% off the subtotal. */
export const COUPON_CODE = "QA10";

export function findProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function formatCents(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function filterProducts(list: Product[], query: string, category: string | null): Product[] {
  const needle = query.trim().toLowerCase();
  return list.filter(
    (product) =>
      (category === null || product.category === category) &&
      (needle === "" ||
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle) ||
        product.descriptionEs.toLowerCase().includes(needle)),
  );
}

/** Most of a product that can be in the cart: what is in stock, up to MAX_QUANTITY. */
export function maxQuantity(product: Product): number {
  return Math.min(product.stock, MAX_QUANTITY);
}

export type CartAction =
  | { type: "add"; productId: string }
  | { type: "set"; productId: string; quantity: number }
  | { type: "remove"; productId: string }
  | { type: "clear" };

export function cartReducer(cart: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "clear":
      return [];
    case "remove":
      return cart.filter((line) => line.productId !== action.productId);
    case "add": {
      const line = cart.find((item) => item.productId === action.productId);
      return cartReducer(cart, { type: "set", productId: action.productId, quantity: (line?.quantity ?? 0) + 1 });
    }
    case "set": {
      const product = findProduct(action.productId);
      if (!product) return cart;
      const quantity = Math.max(0, Math.min(Math.floor(action.quantity), maxQuantity(product)));
      if (quantity === 0) return cartReducer(cart, { type: "remove", productId: action.productId });
      const exists = cart.some((line) => line.productId === action.productId);
      return exists
        ? cart.map((line) => (line.productId === action.productId ? { ...line, quantity } : line))
        : [...cart, { productId: action.productId, quantity }];
    }
  }
}

export type Totals = {
  itemCount: number;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
};

export function isValidCoupon(code: string): boolean {
  return code.trim().toUpperCase() === COUPON_CODE;
}

export function cartTotals(cart: CartLine[], coupon = ""): Totals {
  let itemCount = 0;
  let subtotalCents = 0;
  for (const line of cart) {
    const product = findProduct(line.productId);
    if (!product) continue;
    itemCount += line.quantity;
    subtotalCents += product.priceCents * line.quantity;
  }
  const discountCents = isValidCoupon(coupon) ? Math.round(subtotalCents * 0.1) : 0;
  const afterDiscount = subtotalCents - discountCents;
  const shippingCents = itemCount === 0 || afterDiscount >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
  return { itemCount, subtotalCents, discountCents, shippingCents, totalCents: afterDiscount + shippingCents };
}

export type CheckoutForm = { name: string; email: string; address: string; zip: string };
export type CheckoutErrors = Partial<Record<keyof CheckoutForm, Text>>;

export function validateCheckout(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (form.name.trim().length < 2) errors.name = { en: "Enter your full name.", es: "Escribe tu nombre completo." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = { en: "Enter an email address like name@example.com.", es: "Escribe un correo como nombre@ejemplo.com." };
  if (form.address.trim().length < 5) errors.address = { en: "Enter a street address.", es: "Escribe una dirección." };
  if (!/^\d{5}$/.test(form.zip.trim())) errors.zip = { en: "Enter a 5-digit ZIP code.", es: "Escribe un código postal de 5 dígitos." };
  return errors;
}

/** Order numbers look like LAB-7K2Q9X. */
export function orderNumber(random: () => number = Math.random): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += alphabet[Math.floor(random() * alphabet.length)];
  return `LAB-${suffix}`;
}
