/**
 * The theme model. Two names, one storage key, one DOM contract.
 *
 * `data-theme` on <html> is the source of truth for CSS. `.dark` is toggled
 * too, because dozens of `dark:` utilities and a few `.dark .foo` selectors
 * depend on that class.
 *
 * `localStorage["theme"]` is the same key the old boolean switcher used.
 * Absent or unknown values (a retired theme name included) follow the OS.
 */
export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "theme";

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  if (isTheme(stored)) return stored;
  return prefersDark ? "dark" : "light";
}

export function nextTheme(current: Theme): Theme {
  const i = THEMES.indexOf(current);
  return THEMES[(i + 1) % THEMES.length];
}

export function themeLabel(theme: Theme): "Light" | "Dark" {
  return theme === "light" ? "Light" : "Dark";
}

/**
 * The theme button's artwork, keyed on where the click
 * leads rather than where you are: the dark theme shows the white cowl (switch
 * to light), the light theme shows the black one.
 */
export function toggleCowl(current: Theme): "black" | "white" {
  return current === "dark" ? "white" : "black";
}

type RootLike = {
  dataset: DOMStringMap;
  classList: { toggle(name: string, force: boolean): unknown };
};

export function applyTheme(root: RootLike, theme: Theme): void {
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
}

/**
 * Inline <head> script. It cannot import this module (it runs before any
 * bundle), so it restates resolveTheme and applyTheme by hand. The test in
 * lib/theme.test.ts runs it against the pure functions so the two cannot
 * drift. Uses setAttribute rather than dataset so it also works on the
 * minimal stub the test hands it.
 */
export const THEME_BOOT_SCRIPT = `(function(){var t=localStorage.getItem("theme");var ok=t==="light"||t==="dark";var d=window.matchMedia("(prefers-color-scheme: dark)").matches;var theme=ok?t:(d?"dark":"light");var r=document.documentElement;r.setAttribute("data-theme",theme);r.classList.toggle("dark",theme==="dark");})();`;
