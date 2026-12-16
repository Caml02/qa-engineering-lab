"use client";

import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { categories, categoryText, filterProducts, formatCents, maxQuantity, products } from "@/lib/demo-shop";
import { useCart } from "./use-cart";
import { L } from "@/components/site/l";
import { useLocale } from "@/components/site/use-preferences";

export function ProductGrid() {
  const { cart, dispatch } = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const searchId = useId();
  const { locale } = useLocale();
  const es = locale === "es";
  const visible = filterProducts(products, query, category);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor={searchId} className="text-sm font-medium">
            <L en="Search products" es="Buscar productos" />
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          />
        </div>
        <div role="group" aria-label={es ? "Categoría" : "Category"} className="flex flex-wrap gap-2">
          {[null, ...categories].map((value) => (
            <Button
              key={value ?? "all"}
              size="sm"
              variant={category === value ? "default" : "outline"}
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              {value ? <L {...categoryText(value)} /> : <L en="All" es="Todas" />}
            </Button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          <L en="No products match your search." es="Ningún producto coincide con tu búsqueda." />
        </p>
      ) : (
        <ul aria-label={es ? "Productos" : "Products"} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => {
            const inCart = cart.find((line) => line.productId === product.id)?.quantity ?? 0;
            const soldOut = product.stock === 0;
            const atLimit = !soldOut && inCart >= maxQuantity(product);
            return (
              <li key={product.id} data-testid={`product-${product.id}`} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-medium">{product.name}</h2>
                  <Badge variant={soldOut ? "warning" : "outline"}>
                    {soldOut ? <L en="Out of stock" es="Agotado" /> : <L {...categoryText(product.category)} />}
                  </Badge>
                </div>
                <p className="flex-1 text-sm text-muted-foreground">
                  <L en={product.description} es={product.descriptionEs} />
                </p>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg">{formatCents(product.priceCents)}</span>
                  <Button
                    size="sm"
                    disabled={soldOut || atLimit}
                    aria-label={es ? `Agregar ${product.name} al carrito` : `Add ${product.name} to cart`}
                    onClick={() => {
                      dispatch({ type: "add", productId: product.id });
                      setAnnouncement(es ? `${product.name} agregado al carrito.` : `${product.name} added to cart.`);
                    }}
                  >
                    {soldOut ? (
                      <L en="Sold out" es="Agotado" />
                    ) : atLimit ? (
                      <L en="Limit reached" es="Límite alcanzado" />
                    ) : (
                      <L en="Add to cart" es="Agregar al carrito" />
                    )}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
