/** The two languages the site is written in. English is the default. */
export type Locale = "en" | "es";
export const locales: Locale[] = ["en", "es"];
export const LOCALE_KEY = "lab:locale";
export const THEME_KEY = "lab:theme";

/** A piece of interface text in both languages. */
export type Text = { en: string; es: string };

export function pick(text: Text, locale: Locale): string {
  return text[locale];
}

/**
 * Runs in <head> before the first paint, so the page never flashes the wrong theme or language.
 * Theme: the saved choice, else the system setting. Language: the saved choice, else the browser's.
 */
export const preferencesScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_KEY}");var dark=t?t==="dark":!window.matchMedia("(prefers-color-scheme: light)").matches;d.classList.toggle("dark",dark);d.style.colorScheme=dark?"dark":"light";var l=localStorage.getItem("${LOCALE_KEY}");if(l!=="en"&&l!=="es"){l=(navigator.language||"").toLowerCase().indexOf("es")===0?"es":"en"}d.dataset.locale=l;d.lang=l}catch(e){}})();`;
