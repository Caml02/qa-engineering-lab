"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCents } from "@/lib/demo-shop";
import { ORDER_KEY } from "./checkout-form";
import { L } from "@/components/site/l";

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
        <L en="There is no recent order in this browser." es="No hay un pedido reciente en este navegador." />{" "}
        <Link href="/demo/" className="text-brand underline underline-offset-4">
          <L en="Browse products" es="Ver productos" />
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-6">
      <CircleCheck className="size-8 text-success" aria-hidden="true" />
      <h2 className="text-xl font-semibold">
        <L en="Order placed" es="Pedido realizado" />
      </h2>
      <p>
        <L en="Order number" es="Pedido número" /> <strong data-testid="order-number" className="font-mono">{order.number}</strong>{" "}
        <L
          en={`for ${order.itemCount} ${order.itemCount === 1 ? "item" : "items"}, total`}
          es={`con ${order.itemCount} ${order.itemCount === 1 ? "artículo" : "artículos"}, total`}
        />{" "}
        <span data-testid="order-total" className="font-mono">
          {formatCents(order.totalCents)}
        </span>
        .
      </p>
      <p className="text-sm text-muted-foreground">
        <L
          en={`This is a demo: no email was sent to ${order.email} and nothing was charged.`}
          es={`Esto es una demostración: no se envió ningún correo a ${order.email} y no se cobró nada.`}
        />
      </p>
      <Button asChild variant="outline">
        <Link href="/demo/">
          <L en="Back to the shop" es="Volver a la tienda" />
        </Link>
      </Button>
    </div>
  );
}
