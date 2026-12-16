import type { Metadata } from "next";
import { L } from "@/components/site/l";
import { CartView } from "@/components/demo/cart-view";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        <L en="Cart" es="Carrito" />
      </h1>
      <CartView />
    </>
  );
}
