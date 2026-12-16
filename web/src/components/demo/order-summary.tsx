"use client";

import { formatCents, type Totals } from "@/lib/demo-shop";
import { useLocale } from "@/components/site/use-preferences";
import { L } from "@/components/site/l";

export function OrderSummary({ totals }: { totals: Totals }) {
  const { locale } = useLocale();
  return (
    <dl aria-label={locale === "es" ? "Resumen del pedido" : "Order summary"} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 text-sm">
      <dt className="text-muted-foreground">Subtotal</dt>
      <dd data-testid="subtotal" className="text-right font-mono">{formatCents(totals.subtotalCents)}</dd>
      {totals.discountCents > 0 ? (
        <>
          <dt className="text-muted-foreground">
            <L en="Discount (QA10)" es="Descuento (QA10)" />
          </dt>
          <dd data-testid="discount" className="text-right font-mono">-{formatCents(totals.discountCents)}</dd>
        </>
      ) : null}
      <dt className="text-muted-foreground">
        <L en="Shipping" es="Envío" />
      </dt>
      <dd data-testid="shipping" className="text-right font-mono">
        {totals.shippingCents === 0 ? <L en="Free" es="Gratis" /> : formatCents(totals.shippingCents)}
      </dd>
      <dt className="border-t pt-1.5 font-medium">Total</dt>
      <dd data-testid="total" className="border-t pt-1.5 text-right font-mono font-medium">{formatCents(totals.totalCents)}</dd>
    </dl>
  );
}
