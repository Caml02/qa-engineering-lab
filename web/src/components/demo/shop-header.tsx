"use client";

import Link from "next/link";
import { FlaskConical, ShoppingCart } from "lucide-react";
import { cartTotals } from "@/lib/demo-shop";
import { useCart } from "./use-cart";

export function ShopHeader() {
  const { cart } = useCart();
  const { itemCount } = cartTotals(cart);
  return (
    <header className="border-b bg-card/40">
      <p className="bg-warning/15 px-4 py-1.5 text-center text-xs text-foreground">
        Demo store for automated tests. Products are fictional and nothing is sold or charged.
      </p>
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/demo/" className="flex items-center gap-2 font-semibold tracking-tight">
          <FlaskConical className="size-4 text-brand" aria-hidden="true" />
          Lab Shop
        </Link>
        <nav aria-label="Shop" className="flex items-center gap-4 text-sm">
          <Link href="/dashboard/" className="text-muted-foreground hover:text-foreground">
            Back to the dashboard
          </Link>
          <Link href="/demo/cart/" className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 hover:bg-accent">
            <ShoppingCart className="size-4" aria-hidden="true" />
            Cart
            <span data-testid="cart-count" className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
              {itemCount}
            </span>
            <span className="sr-only">{itemCount === 1 ? "item" : "items"}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
