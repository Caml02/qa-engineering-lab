import type { Metadata } from "next";
import { L } from "@/components/site/l";
import { OrderConfirmation } from "@/components/demo/order-confirmation";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        <L en="Order confirmation" es="Confirmación del pedido" />
      </h1>
      <OrderConfirmation />
    </>
  );
}
