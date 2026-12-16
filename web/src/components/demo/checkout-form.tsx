"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cartTotals, orderNumber, validateCheckout, type CheckoutErrors, type CheckoutForm as Form } from "@/lib/demo-shop";
import { COUPON_KEY } from "./cart-view";
import { OrderSummary } from "./order-summary";
import { useCart } from "./use-cart";

export const ORDER_KEY = "lab-shop:last-order";

const fields: { name: keyof Form; label: string; type: string; autoComplete: string }[] = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "address", label: "Street address", type: "text", autoComplete: "street-address" },
  { name: "zip", label: "ZIP code", type: "text", autoComplete: "postal-code" },
];

export function CheckoutForm() {
  const router = useRouter();
  const { cart, dispatch } = useCart();
  const [form, setForm] = useState<Form>({ name: "", email: "", address: "", zip: "" });
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const coupon = typeof window === "undefined" ? "" : (window.sessionStorage.getItem(COUPON_KEY) ?? "");
  const totals = cartTotals(cart, coupon);

  if (cart.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-6">
        Your cart is empty. <Link href="/demo/" className="text-brand underline underline-offset-4">Browse products</Link>.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <form
        noValidate
        aria-label="Shipping details"
        className="flex flex-col gap-4 rounded-xl border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const found = validateCheckout(form);
          setErrors(found);
          const first = fields.find((field) => found[field.name]);
          if (first) {
            document.getElementById(`checkout-${first.name}`)?.focus();
            return;
          }
          window.sessionStorage.setItem(
            ORDER_KEY,
            JSON.stringify({ number: orderNumber(), email: form.email.trim(), totalCents: totals.totalCents, itemCount: totals.itemCount }),
          );
          window.sessionStorage.removeItem(COUPON_KEY);
          dispatch({ type: "clear" });
          router.push("/demo/order/");
        }}
      >
        {fields.map((field) => {
          const error = errors[field.name];
          const id = `checkout-${field.name}`;
          return (
            <div key={field.name} className="flex flex-col gap-1.5">
              <label htmlFor={id} className="text-sm font-medium">
                {field.label}
              </label>
              <input
                id={id}
                type={field.type}
                autoComplete={field.autoComplete}
                value={form[field.name]}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                className="h-9 rounded-md border bg-background px-3 text-sm aria-invalid:border-destructive"
              />
              {error ? (
                <p id={`${id}-error`} className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
        <p className="text-xs text-muted-foreground">No payment is taken. Placing the order only shows a confirmation.</p>
        <Button type="submit">Place order</Button>
      </form>
      <aside className="h-fit rounded-xl border bg-card p-4">
        <OrderSummary totals={totals} />
      </aside>
    </div>
  );
}
