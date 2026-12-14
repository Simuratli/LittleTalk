import { STORAGE_KEYS } from "@/lib/storage/local-storage";
import type { ThemePreference } from "@/stores/settings-store";

/**
 * Inline script that applies the saved theme and translation visibility to
 * <html> before first paint, so there's no flash of the wrong theme.
 */
export const APPEARANCE_SCRIPT = `(function(){try{var s=(JSON.parse(localStorage.getItem("${STORAGE_KEYS.settings}")||"{}").state)||{};var t=s.theme||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;if(d)r.classList.add("dark");if(s.showTranslations===false)r.setAttribute("data-translations","hidden")}catch(e){}})();`;

export function resolveDark(theme: ThemePreference): boolean {
  return theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

export function applyAppearance(theme: ThemePreference, showTranslations: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolveDark(theme));
  if (showTranslations) root.removeAttribute("data-translations");
  else root.setAttribute("data-translations", "hidden");
}
