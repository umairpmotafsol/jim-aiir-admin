/*
 * Light / dark theme, the same mechanism as the storefront: a data-theme attribute
 * on <html>, with the choice kept in localStorage.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "aiir-theme";

export const themeColors: Record<Theme, string> = { light: "#f6f7f1", dark: "#12150e" };

/** Runs in <head> before first paint so a saved dark theme never flashes light. */
export const themeScript = `(function(){try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()`;

export function currentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
}
