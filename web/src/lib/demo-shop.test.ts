import { describe, expect, it } from "vitest";
import {
  cartReducer,
  cartTotals,
  filterProducts,
  MAX_QUANTITY,
  orderNumber,
  products,
  validateCheckout,
  type CartLine,
} from "./demo-shop";

describe("demo shop catalog", () => {
  it("filters by text and category", () => {
    expect(filterProducts(products, "mug", null).map((p) => p.id)).toEqual(["assertion-mug"]);
    expect(filterProducts(products, "", "Stationery").map((p) => p.id)).toEqual(["trace-notebook", "retry-stickers"]);
    expect(filterProducts(products, "lamp", "Apparel")).toEqual([]);
    expect(filterProducts(products, "café", null).map((p) => p.id)).toEqual(["assertion-mug"]);
  });
});

describe("cart", () => {
  it("adds, increments and caps a line at the stock or the per-order limit", () => {
    let cart: CartLine[] = [];
    cart = cartReducer(cart, { type: "add", productId: "assertion-mug" });
    cart = cartReducer(cart, { type: "add", productId: "assertion-mug" });
    expect(cart).toEqual([{ productId: "assertion-mug", quantity: 2 }]);
    cart = cartReducer(cart, { type: "set", productId: "assertion-mug", quantity: 99 });
    expect(cart[0]?.quantity).toBe(MAX_QUANTITY);
    cart = cartReducer(cart, { type: "set", productId: "flaky-test-net", quantity: 99 });
    expect(cart[1]).toEqual({ productId: "flaky-test-net", quantity: 4 });
  });

  it("never adds an out-of-stock or unknown product", () => {
    expect(cartReducer([], { type: "add", productId: "green-build-hoodie" })).toEqual([]);
    expect(cartReducer([], { type: "add", productId: "nope" })).toEqual([]);
  });

  it("removes a line when its quantity reaches zero", () => {
    const cart = cartReducer([{ productId: "assertion-mug", quantity: 1 }], { type: "set", productId: "assertion-mug", quantity: 0 });
    expect(cart).toEqual([]);
  });
});

describe("totals", () => {
  it("charges shipping under $50 and none at or above it", () => {
    expect(cartTotals([{ productId: "assertion-mug", quantity: 1 }])).toEqual({
      itemCount: 1,
      subtotalCents: 1400,
      discountCents: 0,
      shippingCents: 500,
      totalCents: 1900,
    });
    expect(cartTotals([{ productId: "locator-lamp", quantity: 2 }]).shippingCents).toBe(0);
  });

  it("applies QA10 before deciding on shipping", () => {
    // $54.00 - 10% = $48.60, which is under the free-shipping line.
    const totals = cartTotals([{ productId: "trace-notebook", quantity: 6 }], " qa10 ");
    expect(totals).toMatchObject({ subtotalCents: 5400, discountCents: 540, shippingCents: 500, totalCents: 5360 });
  });

  it("ignores an unknown coupon", () => {
    expect(cartTotals([{ productId: "assertion-mug", quantity: 1 }], "FREE").discountCents).toBe(0);
  });
});

describe("checkout validation", () => {
  it("accepts a complete form", () => {
    expect(validateCheckout({ name: "Ada Lovelace", email: "ada@example.com", address: "12 Test Street", zip: "83000" })).toEqual({});
  });

  it("explains every field that is wrong", () => {
    expect(Object.keys(validateCheckout({ name: "A", email: "ada@", address: "", zip: "8300" }))).toEqual([
      "name",
      "email",
      "address",
      "zip",
    ]);
  });
});

describe("order numbers", () => {
  it("are LAB- and six unambiguous characters", () => {
    expect(orderNumber(() => 0)).toBe("LAB-AAAAAA");
    expect(orderNumber()).toMatch(/^LAB-[A-HJ-NP-Z2-9]{6}$/);
  });
});
