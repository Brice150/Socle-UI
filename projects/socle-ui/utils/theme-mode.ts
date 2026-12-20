export type ThemeMode = 'system' | 'light' | 'dark';

export interface ThemeModeOption {
  value: ThemeMode;
  label: string;
  icon: string;
}

export const THEME_MODE_OPTIONS: ThemeModeOption[] = [
  { value: 'system', label: 'Système', icon: 'bx-desktop' },
  { value: 'light', label: 'Clair', icon: 'bx-sun' },
  { value: 'dark', label: 'Sombre', icon: 'bx-moon' },
];

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function themeModeLabel(mode: ThemeMode): string {
  return THEME_MODE_OPTIONS.find((option) => option.value === mode)!.label;
}

export function themeModeOf(user: { themeMode?: ThemeMode }): ThemeMode {
  return isThemeMode(user.themeMode) ? user.themeMode : 'system';
}

export function systemPrefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-color-scheme: dark)').matches
  );
}

export function resolvesToDark(mode: ThemeMode): boolean {
  return mode === 'dark' || (mode === 'system' && systemPrefersDark());
}

/** Valeur de l'attribut `data-theme` qui pilote `color-scheme` (voir tokens.css). */
export type ResolvedTheme = 'light' | 'dark';

/**
 * Applique un mode d'affichage au document : le mode « système » est résolu
 * ici, l'attribut porte donc toujours le thème effectif, ce qui permet aux
 * styles qui en dépendent (`:host-context([data-theme='dark'])`) de suivre.
 */
export function applyThemeMode(doc: Document, mode: ThemeMode): ResolvedTheme {
  const theme: ResolvedTheme = resolvesToDark(mode) ? 'dark' : 'light';
  doc.documentElement.setAttribute('data-theme', theme);
  return theme;
}

/** Thème effectif du document. */
export function isDarkTheme(doc: Document): boolean {
  return doc.documentElement.getAttribute('data-theme') === 'dark';
}
