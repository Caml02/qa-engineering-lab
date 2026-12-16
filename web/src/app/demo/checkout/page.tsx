import type { Metadata } from "next";
import { L } from "@/components/site/l";
import { CheckoutForm } from "@/components/demo/checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        <L en="Checkout" es="Pago" />
      </h1>
      <CheckoutForm />
    </>
  );
}
