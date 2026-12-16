"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LOCALE_KEY, THEME_KEY, type Locale } from "@/lib/i18n";

export type Theme = "light" | "dark";

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-locale"] });
  return () => observer.disconnect();
}

const readLocale = (): Locale => (document.documentElement.dataset.locale === "es" ? "es" : "en");
const readTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

/** The language shown on the page. Change it with setLocale; the choice is kept in localStorage. */
export function useLocale() {
  const locale = useSyncExternalStore(subscribe, readLocale, () => "en" as Locale);
  const setLocale = useCallback((next: Locale) => {
    const root = document.documentElement;
    root.dataset.locale = next;
    root.lang = next;
    try {
      window.localStorage.setItem(LOCALE_KEY, next);
    } catch {}
  }, []);
  return { locale, setLocale };
}

/** Light or dark theme. Change it with setTheme; the choice is kept in localStorage. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {}
  }, []);
  return { theme, setTheme };
}
