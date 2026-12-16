"use client";

import { Languages, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale, useTheme } from "./use-preferences";

export function LanguageToggle() {
  const { locale, setLocale } = useLocale();
  const next = locale === "en" ? "es" : "en";
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLocale(next)}
      aria-label={locale === "en" ? "ES, ver en español" : "EN, view in English"}
      lang={next}
      data-testid="language-toggle"
    >
      <Languages aria-hidden="true" />
      <span aria-hidden="true">{next.toUpperCase()}</span>
    </Button>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { locale } = useLocale();
  const toLight = theme === "dark";
  const label = toLight
    ? locale === "es" ? "Usar tema claro" : "Use light theme"
    : locale === "es" ? "Usar tema oscuro" : "Use dark theme";
  return (
    <Button variant="ghost" size="icon" onClick={() => setTheme(toLight ? "light" : "dark")} aria-label={label} data-testid="theme-toggle">
      {toLight ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}
