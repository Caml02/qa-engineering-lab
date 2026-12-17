"use client";

import { useCallback, useSyncExternalStore } from "react";
import { parseMarks, type ManualMark, type ManualMarks } from "@/content/tests/manual-cases";

const KEY = "qa-lab:manual-results";
const EMPTY: ManualMarks = {};
const listeners = new Set<() => void>();
let cached: { raw: string | null; marks: ManualMarks } = { raw: null, marks: EMPTY };

function read(): ManualMarks {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {}
  if (raw === cached.raw) return cached.marks;
  cached = { raw, marks: parseMarks(raw) };
  return cached.marks;
}

function write(marks: ManualMarks) {
  try {
    if (Object.keys(marks).length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(marks));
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

/** Manual test results, kept only in this browser's localStorage. */
export function useManualMarks() {
  const marks = useSyncExternalStore(subscribe, read, () => EMPTY);
  /** Sets a case's mark, or clears it when the same mark is picked again. */
  const mark = useCallback((id: string, value: ManualMark) => {
    const next = { ...read() };
    if (next[id] === value) delete next[id];
    else next[id] = value;
    write(next);
  }, []);
  const clear = useCallback(() => write({}), []);
  return { marks, mark, clear };
}
