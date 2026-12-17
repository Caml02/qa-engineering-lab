"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  SIGNED_OUT,
  parseAccount,
  signIn as attempt,
  type AccountState,
} from "@/lib/demo-account";

const KEY = "lab-shop:account";
const listeners = new Set<() => void>();
let cached: { raw: string | null; state: AccountState } = {
  raw: null,
  state: SIGNED_OUT,
};

function read(): AccountState {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cached.raw) cached = { raw, state: parseAccount(raw) };
  return cached.state;
}

function write(state: AccountState) {
  window.localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((listener) => listener());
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

/** The Lab Shop demo account, kept in this browser's localStorage. */
export function useAccount() {
  const account = useSyncExternalStore(subscribe, read, () => SIGNED_OUT);
  const signIn = useCallback((email: string, password: string) => {
    const { result, state } = attempt(read(), email, password);
    write(state);
    return result;
  }, []);
  const signOut = useCallback(() => write({ ...read(), signedIn: false }), []);
  const reset = useCallback(() => write(SIGNED_OUT), []);
  return { account, signIn, signOut, reset };
}
