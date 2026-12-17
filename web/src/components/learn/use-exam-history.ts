"use client";

import { useCallback, useSyncExternalStore } from "react";
import { addToHistory, parseHistory, type ExamRecord } from "@/content/learn/exam";

const KEY = "qa-lab:exam-history";
const EMPTY: ExamRecord[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; history: ExamRecord[] } = { raw: null, history: EMPTY };

function read(): ExamRecord[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {}
  if (raw === cached.raw) return cached.history;
  cached = { raw, history: parseHistory(raw) };
  return cached.history;
}

function write(history: ExamRecord[]) {
  try {
    if (history.length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(history));
  } catch {}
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

/** Level check results, kept only in this browser's localStorage. */
export function useExamHistory() {
  const history = useSyncExternalStore(subscribe, read, () => EMPTY);
  const save = useCallback((record: ExamRecord) => write(addToHistory(read(), record)), []);
  const clear = useCallback(() => write([]), []);
  return { history, save, clear };
}
