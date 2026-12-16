"use client";

import { useCallback, useSyncExternalStore } from "react";
import { cartReducer, type CartAction, type CartLine } from "@/lib/demo-shop";

const KEY = "lab-shop:cart";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; cart: CartLine[] } = { raw: null, cart: EMPTY };

function read(): CartLine[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw === cached.raw) return cached.cart;
  let cart = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      cart = parsed.filter(
        (line): line is CartLine =>
          typeof line?.productId === "string" && Number.isInteger(line?.quantity) && line.quantity > 0,
      );
    }
  } catch {
    cart = EMPTY;
  }
  cached = { raw, cart };
  return cart;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => event.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The Lab Shop cart, kept in this browser's localStorage. */
export function useCart() {
  const cart = useSyncExternalStore(subscribe, read, () => EMPTY);
  const dispatch = useCallback((action: CartAction) => {
    const next = cartReducer(read(), action);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((listener) => listener());
  }, []);
  return { cart, dispatch };
}
