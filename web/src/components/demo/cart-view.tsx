"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cartTotals, findProduct, formatCents, FREE_SHIPPING_CENTS, isValidCoupon, maxQuantity } from "@/lib/demo-shop";
import { OrderSummary } from "./order-summary";
import { useCart } from "./use-cart";

export const COUPON_KEY = "lab-shop:coupon";

export function CartView() {
  const { cart, dispatch } = useCart();
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const couponId = useId();
  const totals = cartTotals(cart, coupon);

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-6">
        <p>Your cart is empty.</p>
        <Button asChild variant="outline">
          <Link href="/demo/">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <ul aria-label="Cart items" className="flex flex-col gap-3">
        {cart.map((line) => {
          const product = findProduct(line.productId);
          if (!product) return null;
          return (
            <li key={line.productId} data-testid={`cart-line-${product.id}`} className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4">
              <div className="flex-1">
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-muted-foreground">{formatCents(product.priceCents)} each</p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                Quantity
                <select
                  value={line.quantity}
                  onChange={(event) => dispatch({ type: "set", productId: product.id, quantity: Number(event.target.value) })}
                  className="h-9 rounded-md border bg-background px-2"
                >
                  {Array.from({ length: maxQuantity(product) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <span className="w-20 text-right font-mono">{formatCents(product.priceCents * line.quantity)}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${product.name}`}
                onClick={() => dispatch({ type: "remove", productId: product.id })}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ul>

      <aside className="flex h-fit flex-col gap-4 rounded-xl border bg-card p-4">
        <form
          className="flex flex-col gap-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            if (isValidCoupon(code)) {
              setCoupon(code);
              window.sessionStorage.setItem(COUPON_KEY, code.trim().toUpperCase());
              setCouponMessage("QA10 applied: 10% off the subtotal.");
            } else {
              setCoupon("");
              window.sessionStorage.removeItem(COUPON_KEY);
              setCouponMessage("That code is not valid.");
            }
          }}
        >
          <label htmlFor={couponId} className="text-sm font-medium">
            Coupon code
          </label>
          <div className="flex gap-2">
            <input id={couponId} value={code} onChange={(event) => setCode(event.target.value)} className="h-9 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm" />
            <Button type="submit" variant="outline">
              Apply
            </Button>
          </div>
          <p role="status" className="min-h-5 text-sm text-muted-foreground">
            {couponMessage}
          </p>
        </form>
        <OrderSummary totals={totals} />
        {totals.shippingCents > 0 ? (
          <p className="text-xs text-muted-foreground">Orders of {formatCents(FREE_SHIPPING_CENTS)} or more ship free.</p>
        ) : null}
        <Button asChild>
          <Link href="/demo/checkout/">Go to checkout</Link>
        </Button>
      </aside>
    </div>
  );
}
