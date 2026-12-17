"use client";

import Link from "next/link";
import { FlaskConical, ShoppingCart, UserRound } from "lucide-react";
import { cartTotals } from "@/lib/demo-shop";
import { useCart } from "./use-cart";
import { useAccount } from "./use-account";
import { L } from "@/components/site/l";
import { useLocale } from "@/components/site/use-preferences";
import { SiteControls } from "@/components/site/site-controls";

export function ShopHeader() {
  const { cart } = useCart();
  const { itemCount } = cartTotals(cart);
  const { locale } = useLocale();
  const { account } = useAccount();
  return (
    <header className="border-b bg-card/40">
      <p className="bg-warning/15 px-4 py-1.5 text-center text-xs text-foreground">
        <L
          en="Demo store for automated tests. Products are fictional and nothing is sold or charged."
          es="Tienda de demostración para pruebas automatizadas. Los productos son ficticios y no se vende ni se cobra nada."
        />
      </p>
      <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2">
        <Link href="/demo/" className="flex items-center gap-2 font-semibold tracking-tight">
          <FlaskConical className="size-4 text-brand" aria-hidden="true" />
          Lab Shop
        </Link>
        <nav aria-label={locale === "es" ? "Tienda" : "Shop"} className="flex flex-wrap items-center gap-2 text-sm sm:gap-4">
          <Link href="/dashboard/" className="text-muted-foreground hover:text-foreground">
            <L en="Dashboard" es="Dashboard" />
          </Link>
          <SiteControls />
          <Link href="/demo/login/" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
            <UserRound className="size-4" aria-hidden="true" />
            {account.signedIn ? <L en="Account" es="Cuenta" /> : <L en="Sign in" es="Iniciar sesión" />}
          </Link>
          <Link href="/demo/cart/" className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 hover:bg-accent">
            <ShoppingCart className="size-4" aria-hidden="true" />
            <L en="Cart" es="Carrito" />
            <span data-testid="cart-count" className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
              {itemCount}
            </span>
            <span className="sr-only">
              {locale === "es" ? (itemCount === 1 ? "artículo" : "artículos") : itemCount === 1 ? "item" : "items"}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
