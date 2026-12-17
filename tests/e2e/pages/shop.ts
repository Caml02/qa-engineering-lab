import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Page objects for Lab Shop, the demo store under web/src/app/demo. Tests talk to the shop through
 * these classes, so a change in the markup is fixed in one place. Locators use roles, labels and
 * test ids, never CSS paths.
 */

export class ShopPage {
  readonly search: Locator;
  readonly products: Locator;
  readonly cartCount: Locator;
  readonly emptyMessage: Locator;

  constructor(readonly page: Page) {
    this.search = page.getByLabel("Search products");
    this.products = page.getByRole("list", { name: "Products" }).getByRole("listitem");
    this.cartCount = page.getByTestId("cart-count");
    this.emptyMessage = page.getByText("No products match your search.");
  }

  async goto() {
    await this.page.goto("/demo/");
    await expect(this.page.getByRole("heading", { level: 1, name: "Lab Shop" })).toBeVisible();
  }

  product(id: string): Locator {
    return this.page.getByTestId(`product-${id}`);
  }

  category(name: string): Locator {
    return this.page.getByRole("group", { name: "Category" }).getByRole("button", { name, exact: true });
  }

  async add(productName: string, times = 1) {
    const button = this.page.getByRole("button", { name: `Add ${productName} to cart` });
    for (let i = 0; i < times; i++) await button.click();
  }

  async openCart(): Promise<CartPage> {
    await this.page.getByRole("link", { name: /^Cart/ }).click();
    const cart = new CartPage(this.page);
    await expect(this.page.getByRole("heading", { level: 1, name: "Cart" })).toBeVisible();
    return cart;
  }
}

export class CartPage {
  readonly lines: Locator;
  readonly coupon: Locator;
  readonly couponStatus: Locator;

  constructor(readonly page: Page) {
    this.lines = page.getByRole("list", { name: "Cart items" }).getByRole("listitem");
    this.coupon = page.getByLabel("Coupon code");
    this.couponStatus = page.locator("form").getByRole("status");
  }

  line(id: string): Locator {
    return this.page.getByTestId(`cart-line-${id}`);
  }

  async setQuantity(id: string, quantity: number) {
    await this.line(id).getByLabel("Quantity").selectOption(String(quantity));
  }

  async remove(productName: string) {
    await this.page.getByRole("button", { name: `Remove ${productName}` }).click();
  }

  async applyCoupon(code: string) {
    await this.coupon.fill(code);
    await this.page.getByRole("button", { name: "Apply" }).click();
  }

  total(part: "subtotal" | "discount" | "shipping" | "total"): Locator {
    return this.page.getByTestId(part);
  }

  async checkout(): Promise<CheckoutPage> {
    await this.page.getByRole("link", { name: "Go to checkout" }).click();
    await expect(this.page.getByRole("heading", { level: 1, name: "Checkout" })).toBeVisible();
    return new CheckoutPage(this.page);
  }
}

export type ShippingDetails = { name: string; email: string; address: string; zip: string };

export class CheckoutPage {
  readonly form: Locator;

  constructor(readonly page: Page) {
    this.form = page.getByRole("form", { name: "Shipping details" });
  }

  field(label: "Full name" | "Email" | "Street address" | "ZIP code"): Locator {
    return this.form.getByLabel(label);
  }

  async fill(details: Partial<ShippingDetails>) {
    if (details.name !== undefined) await this.field("Full name").fill(details.name);
    if (details.email !== undefined) await this.field("Email").fill(details.email);
    if (details.address !== undefined) await this.field("Street address").fill(details.address);
    if (details.zip !== undefined) await this.field("ZIP code").fill(details.zip);
  }

  async placeOrder() {
    await this.form.getByRole("button", { name: "Place order" }).click();
  }
}

export class SignInPage {
  readonly form: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly alert: Locator;

  constructor(readonly page: Page) {
    this.form = page.getByRole("form", { name: "Sign in" });
    this.email = this.form.getByLabel("Email");
    this.password = this.form.getByLabel("Password");
    this.alert = this.form.getByRole("alert");
  }

  async goto() {
    await this.page.goto("/demo/login/");
    await expect(this.page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
  }

  /** The demo credentials, read from the page the way a person would. */
  async demoCredentials() {
    return {
      email: await this.page.getByTestId("demo-email").innerText(),
      password: await this.page.getByTestId("demo-password").innerText(),
    };
  }

  async signIn(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.form.getByRole("button", { name: "Sign in" }).click();
  }
}
