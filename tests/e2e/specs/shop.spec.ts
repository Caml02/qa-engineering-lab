import { CartPage, CheckoutPage, ShopPage } from "../pages/shop";
import { expect, test } from "./support";

/*
 * Text checks use innerText: the site renders English and Spanish and hides one with CSS,
 * and innerText, unlike textContent, only reads what is shown.
 *
 * Lab Shop end to end: the flows a store's QA team would cover first. Prices come from
 * web/src/content/demo/products.json; the rules (QA10 coupon, free shipping from $50,
 * at most 5 of a product) from web/src/lib/demo-shop.ts.
 */

test.describe("Lab Shop", () => {
  test("a shopper finds products by search and category", async ({ page, consoleErrors }) => {
    const shop = new ShopPage(page);
    await test.step("open the shop", () => shop.goto());

    await test.step("all six products are listed", async () => {
      await expect(shop.products).toHaveCount(6);
    });

    await test.step("searching 'lamp' leaves only the Locator Lamp", async () => {
      await shop.search.fill("lamp");
      await expect(shop.products).toHaveCount(1);
      await expect(shop.product("locator-lamp")).toBeVisible();
    });

    await test.step("a search with no match says so", async () => {
      await shop.search.fill("teapot");
      await expect(shop.emptyMessage).toBeVisible();
    });

    await test.step("the Stationery filter shows two products and is marked as pressed", async () => {
      await shop.search.fill("");
      await shop.category("Stationery").click();
      await expect(shop.category("Stationery")).toHaveAttribute("aria-pressed", "true");
      await expect(shop.products).toHaveCount(2);
    });

    expect(consoleErrors).toEqual([]);
  });

  test("a sold-out product cannot be added", async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    const hoodie = shop.product("green-build-hoodie");
    await expect(hoodie).toContainText("Out of stock");
    await expect(hoodie.getByRole("button", { name: "Add Green Build Hoodie to cart" })).toBeDisabled();
  });

  test("the cart stops at the stock limit and the header count follows it", async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();

    await test.step("the Flaky Test Net has 4 in stock, so the fifth click is not possible", async () => {
      await shop.add("Flaky Test Net", 4);
      await expect(shop.cartCount).toHaveText("4", { useInnerText: true });
      await expect(shop.product("flaky-test-net").getByRole("button")).toHaveText("Limit reached", {
        useInnerText: true,
      });
      await expect(shop.product("flaky-test-net").getByRole("button")).toBeDisabled();
    });

    await test.step("the cart survives a reload", async () => {
      await page.reload();
      await expect(shop.cartCount).toHaveText("4", { useInnerText: true });
    });
  });

  test("a full order: cart, coupon, free shipping and checkout", async ({ page, consoleErrors }) => {
    const shop = new ShopPage(page);
    let cart: CartPage;
    let checkout: CheckoutPage;

    await test.step("add two Assertion Mugs and a Locator Lamp", async () => {
      await shop.goto();
      await shop.add("Assertion Mug", 2);
      await shop.add("Locator Lamp");
      await expect(shop.cartCount).toHaveText("3", { useInnerText: true });
    });

    await test.step("the cart shows $67.00 with free shipping", async () => {
      cart = await shop.openCart();
      await expect(cart.lines).toHaveCount(2);
      await expect(cart.total("subtotal")).toHaveText("$67.00", { useInnerText: true });
      await expect(cart.total("shipping")).toHaveText("Free", { useInnerText: true });
      await expect(cart.total("total")).toHaveText("$67.00", { useInnerText: true });
    });

    await test.step("an unknown coupon is refused", async () => {
      await cart.applyCoupon("FREE100");
      await expect(cart.couponStatus).toHaveText("That code is not valid.", { useInnerText: true });
      await expect(cart.total("discount")).toHaveCount(0);
    });

    await test.step("QA10 takes 10% off: $60.30", async () => {
      await cart.applyCoupon("qa10");
      await expect(cart.couponStatus).toHaveText("QA10 applied: 10% off the subtotal.", { useInnerText: true });
      await expect(cart.total("discount")).toHaveText("-$6.70", { useInnerText: true });
      await expect(cart.total("total")).toHaveText("$60.30", { useInnerText: true });
    });

    await test.step("removing the lamp drops the order under $50, so shipping costs $5.00", async () => {
      await cart.remove("Locator Lamp");
      await expect(cart.lines).toHaveCount(1);
      await expect(cart.total("subtotal")).toHaveText("$28.00", { useInnerText: true });
      await expect(cart.total("shipping")).toHaveText("$5.00", { useInnerText: true });
      // $28.00 - $2.80 coupon + $5.00 shipping
      await expect(cart.total("total")).toHaveText("$30.20", { useInnerText: true });
    });

    await test.step("checkout points at each invalid field", async () => {
      checkout = await cart.checkout();
      await checkout.fill({ name: "Ada Lovelace", email: "ada@", address: "12 Test Street", zip: "830" });
      await checkout.placeOrder();
      await expect(checkout.field("Email")).toHaveAttribute("aria-invalid", "true");
      await expect(checkout.field("Email")).toBeFocused();
      await expect(checkout.field("ZIP code")).toHaveAccessibleDescription("Enter a 5-digit ZIP code.");
      await expect(checkout.field("Full name")).not.toHaveAttribute("aria-invalid", "true");
    });

    await test.step("with valid details the order is placed and the cart empties", async () => {
      await checkout.fill({ email: "ada@example.com", zip: "83000" });
      await checkout.placeOrder();
      await expect(page).toHaveURL(/\/demo\/order\/$/);
      await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
      await expect(page.getByTestId("order-number")).toHaveText(/^LAB-[A-Z2-9]{6}$/, { useInnerText: true });
      await expect(page.getByTestId("order-total")).toHaveText("$30.20", { useInnerText: true });
      await expect(shop.cartCount).toHaveText("0", { useInnerText: true });
    });

    expect(consoleErrors).toEqual([]);
  });

  test("the cart can be changed with the quantity menu", async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    await shop.add("Trace Notebook");
    const cart = await shop.openCart();
    await cart.setQuantity("trace-notebook", 5);
    await expect(cart.total("subtotal")).toHaveText("$45.00", { useInnerText: true });
    await expect(shop.cartCount).toHaveText("5", { useInnerText: true });
  });
});
