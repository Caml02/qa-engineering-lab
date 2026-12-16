import type { Metadata } from "next";
import { CheckoutForm } from "@/components/demo/checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
      <CheckoutForm />
    </>
  );
}
