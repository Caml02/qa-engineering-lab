import { formatCents, type Totals } from "@/lib/demo-shop";

export function OrderSummary({ totals }: { totals: Totals }) {
  return (
    <dl aria-label="Order summary" className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 text-sm">
      <dt className="text-muted-foreground">Subtotal</dt>
      <dd data-testid="subtotal" className="text-right font-mono">{formatCents(totals.subtotalCents)}</dd>
      {totals.discountCents > 0 ? (
        <>
          <dt className="text-muted-foreground">Discount (QA10)</dt>
          <dd data-testid="discount" className="text-right font-mono">-{formatCents(totals.discountCents)}</dd>
        </>
      ) : null}
      <dt className="text-muted-foreground">Shipping</dt>
      <dd data-testid="shipping" className="text-right font-mono">
        {totals.shippingCents === 0 ? "Free" : formatCents(totals.shippingCents)}
      </dd>
      <dt className="border-t pt-1.5 font-medium">Total</dt>
      <dd data-testid="total" className="border-t pt-1.5 text-right font-mono font-medium">{formatCents(totals.totalCents)}</dd>
    </dl>
  );
}
