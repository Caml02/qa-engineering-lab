import type { Metadata } from "next";
import { CartView } from "@/components/demo/cart-view";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Cart</h1>
      <CartView />
    </>
  );
}
