import { LanguageToggle, ThemeToggle } from "./preference-toggles";
import { SiteSearch } from "./site-search";

/** Search, language and theme, in that order, for every top bar. */
export function SiteControls() {
  return (
    <div className="flex items-center gap-1">
      <SiteSearch />
      <LanguageToggle />
      <ThemeToggle />
    </div>
  );
}
