import { ProductGrid } from "@/components/demo/product-grid";

export default function ShopPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Lab Shop</h1>
        <p className="text-sm text-muted-foreground">
          The demo app the Playwright suite tests: search, filters, a cart, a coupon and a checkout form.
        </p>
      </div>
      <ProductGrid />
    </>
  );
}
