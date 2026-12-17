/**
 * Integration: the Lab Shop's account, catalog, cart, coupon and checkout rules working together,
 * the way the store page chains them, with the browser's storage stood in by JSON round trips.
 */
import { describe, expect, it } from "vitest";
import { DEMO_EMAIL, DEMO_PASSWORD, SIGNED_OUT, isLocked, parseAccount, signIn, type AccountState } from "./demo-account";
import {
  FREE_SHIPPING_CENTS,
  SHIPPING_CENTS,
  cartReducer,
  cartTotals,
  filterProducts,
  maxQuantity,
  orderNumber,
  products,
  validateCheckout,
  type CartLine,
} from "./demo-shop";

/** What the page does on every change: write to storage, then read it back after a reload. */
const reload = (state: AccountState) => parseAccount(JSON.stringify(state));
const reloadCart = (cart: CartLine[]) => JSON.parse(JSON.stringify(cart)) as CartLine[];

const inStock = products.filter((product) => product.stock > 0);
const cheapest = [...inStock].sort((a, b) => a.priceCents - b.priceCents)[0]!;
const priciest = [...inStock].sort((a, b) => b.priceCents - a.priceCents)[0]!;

describe("Lab Shop order (integration)", () => {
  it("signs in, fills a cart from a search, survives a reload and checks out with the coupon", () => {
    let account = reload(signIn(SIGNED_OUT, ` ${DEMO_EMAIL.toUpperCase()} `, DEMO_PASSWORD).state);
    expect(account.signedIn).toBe(true);

    const found = filterProducts(products, priciest.name.split(" ")[0]!, null);
    expect(found.map((product) => product.id)).toContain(priciest.id);

    let cart: CartLine[] = [];
    cart = cartReducer(cart, { type: "add", productId: priciest.id });
    cart = cartReducer(cart, { type: "add", productId: cheapest.id });
    cart = reloadCart(cart);
    account = reload(account);
    expect(account.signedIn).toBe(true);

    const plain = cartTotals(cart);
    const withCoupon = cartTotals(cart, " qa10 ");
    expect(withCoupon.discountCents).toBe(Math.round(plain.subtotalCents * 0.1));
    expect(withCoupon.shippingCents).toBe(
      plain.subtotalCents - withCoupon.discountCents >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS,
    );
    expect(withCoupon.totalCents).toBe(withCoupon.subtotalCents - withCoupon.discountCents + withCoupon.shippingCents);

    const form = { name: "Ana Tester", email: "ana@example.com", address: "Main St 100", zip: "32000" };
    expect(validateCheckout(form)).toEqual({});
    expect(orderNumber(() => 0)).toMatch(/^LAB-[A-Z2-9]{6}$/);
    cart = cartReducer(cart, { type: "clear" });
    expect(cartTotals(cart).totalCents).toBe(0);
  });

  it("keeps the lock after a reload, so three wrong passwords block even the right one", () => {
    let account = SIGNED_OUT;
    for (let i = 0; i < 3; i++) account = reload(signIn(account, DEMO_EMAIL, "wrong").state);
    expect(isLocked(account)).toBe(true);
    const after = signIn(reload(account), DEMO_EMAIL, DEMO_PASSWORD);
    expect(after.result.outcome).toBe("locked");
    expect(after.state.signedIn).toBe(false);
  });

  it("never lets the cart go past the stock, even when a stored cart asks for more", () => {
    const stored = reloadCart([{ productId: priciest.id, quantity: 99 }]);
    const cart = cartReducer(stored, { type: "set", productId: priciest.id, quantity: stored[0]!.quantity });
    expect(cart[0]?.quantity).toBe(maxQuantity(priciest));
    const soldOut = products.find((product) => product.stock === 0);
    if (soldOut) expect(cartReducer(cart, { type: "add", productId: soldOut.id })).toEqual(cart);
  });
});
