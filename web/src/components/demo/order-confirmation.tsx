"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCents } from "@/lib/demo-shop";
import { ORDER_KEY } from "./checkout-form";

type Order = { number: string; email: string; totalCents: number; itemCount: number };

function readOrder(): string | null {
  return window.sessionStorage.getItem(ORDER_KEY);
}

export function OrderConfirmation() {
  const raw = useSyncExternalStore(() => () => {}, readOrder, () => null);
  let order: Order | null = null;
  try {
    order = raw ? (JSON.parse(raw) as Order) : null;
  } catch {
    order = null;
  }

  if (!order) {
    return (
      <p className="rounded-xl border border-dashed p-6">
        There is no recent order in this browser. <Link href="/demo/" className="text-brand underline underline-offset-4">Browse products</Link>.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-6">
      <CircleCheck className="size-8 text-success" aria-hidden="true" />
      <h2 className="text-xl font-semibold">Order placed</h2>
      <p>
        Order number <strong data-testid="order-number" className="font-mono">{order.number}</strong> for{" "}
        {order.itemCount} {order.itemCount === 1 ? "item" : "items"}, total <span data-testid="order-total" className="font-mono">{formatCents(order.totalCents)}</span>.
      </p>
      <p className="text-sm text-muted-foreground">
        This is a demo: no email was sent to {order.email} and nothing was charged.
      </p>
      <Button asChild variant="outline">
        <Link href="/demo/">Back to the shop</Link>
      </Button>
    </div>
  );
}
