import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/demo/order-confirmation";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Order confirmation</h1>
      <OrderConfirmation />
    </>
  );
}
