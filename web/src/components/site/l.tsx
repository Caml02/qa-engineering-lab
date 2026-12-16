import type { Text } from "@/lib/i18n";

/**
 * Renders interface text in both languages; CSS shows the one that matches <html data-locale>.
 * Works in server components and never flashes the wrong language. Hidden copies are display:none,
 * so screen readers and accessible names only see the visible language.
 */
export function L({ en, es }: Text) {
  return (
    <>
      <span data-l="en" lang="en">
        {en}
      </span>
      <span data-l="es" lang="es">
        {es}
      </span>
    </>
  );
}
