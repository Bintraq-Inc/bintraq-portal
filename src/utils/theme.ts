import { useSyncExternalStore } from 'react';

/** "system" follows the device; it is offered only on the Settings page. */
export type ThemeChoice = 'light' | 'dark' | 'system';

export const THEME_KEY = 'bintraq-theme';
const CHANGE_EVENT = 'bintraq-theme-change';

function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function getTheme(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return isThemeChoice(value) ? value : 'light';
  } catch {
    return 'light';
  }
}

/** Applies the theme to <html data-theme> and remembers it in this browser. */
export function setTheme(choice: ThemeChoice): void {
  document.documentElement.dataset.theme = choice;
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Storage can be unavailable (private mode); the choice still applies to this page.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function resetTheme(): void {
  try {
    localStorage.removeItem(THEME_KEY);
  } catch {
    // ignore
  }
  setTheme('light');
}

function subscribe(notify: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener('storage', notify);
  return () => {
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener('storage', notify);
  };
}

export function useTheme(): [ThemeChoice, (choice: ThemeChoice) => void] {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light' as ThemeChoice);
  return [theme, setTheme];
}
