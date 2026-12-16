"use client";

import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { categories, filterProducts, formatCents, maxQuantity, products } from "@/lib/demo-shop";
import { useCart } from "./use-cart";

export function ProductGrid() {
  const { cart, dispatch } = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const searchId = useId();
  const visible = filterProducts(products, query, category);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor={searchId} className="text-sm font-medium">
            Search products
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          />
        </div>
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          {[null, ...categories].map((value) => (
            <Button
              key={value ?? "all"}
              size="sm"
              variant={category === value ? "default" : "outline"}
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              {value ?? "All"}
            </Button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          No products match your search.
        </p>
      ) : (
        <ul aria-label="Products" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => {
            const inCart = cart.find((line) => line.productId === product.id)?.quantity ?? 0;
            const soldOut = product.stock === 0;
            const atLimit = !soldOut && inCart >= maxQuantity(product);
            return (
              <li key={product.id} data-testid={`product-${product.id}`} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-medium">{product.name}</h2>
                  <Badge variant={soldOut ? "warning" : "outline"}>{soldOut ? "Out of stock" : product.category}</Badge>
                </div>
                <p className="flex-1 text-sm text-muted-foreground">{product.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg">{formatCents(product.priceCents)}</span>
                  <Button
                    size="sm"
                    disabled={soldOut || atLimit}
                    aria-label={`Add ${product.name} to cart`}
                    onClick={() => {
                      dispatch({ type: "add", productId: product.id });
                      setAnnouncement(`${product.name} added to cart.`);
                    }}
                  >
                    {soldOut ? "Sold out" : atLimit ? "Limit reached" : "Add to cart"}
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
