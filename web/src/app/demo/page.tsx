import { ProductGrid } from "@/components/demo/product-grid";
import { L } from "@/components/site/l";

export default function ShopPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Lab Shop</h1>
        <p className="text-sm text-muted-foreground">
          <L
            en="The demo app the Playwright suite tests: search, filters, a cart, a coupon and a checkout form."
            es="La app de demostración que prueba la suite de Playwright: búsqueda, filtros, carrito, cupón y formulario de pago."
          />
        </p>
      </div>
      <ProductGrid />
    </>
  );
}
