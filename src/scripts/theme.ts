export type Theme = 'light' | 'dark';

/** Читает сохранённую тему; никогда не бросает исключение (приватный режим, блокировка данных). */
export function readStoredTheme(storage: Pick<Storage, 'getItem'> | null): string | null {
  try {
    return storage ? storage.getItem('theme') : null;
  } catch {
    return null;
  }
}

export function getInitialTheme(stored: string | null, prefersDark: boolean, fallback: Theme = 'light'): Theme {
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersDark ? 'dark' : fallback;
}

/** Выполняется inline в <head> до отрисовки; использует только функции выше. */
export function bootTheme(fallback: Theme): void {
  let storage: Storage | null = null;
  try {
    storage = window.localStorage;
  } catch {
    storage = null;
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = getInitialTheme(readStoredTheme(storage), prefersDark, fallback);
}

/**
 * Строка для <script is:inline>: функции сериализуются, чтобы логика жила в одном месте.
 * fallback — тема, когда читатель ничего не выбирал и система светлая. Лендинг передаёт
 * 'light' и ведёт себя как раньше, /portfolio/ — 'dark': страницу согласовали тёмной.
 */
export const themeBootScriptFor = (fallback: Theme): string =>
  [readStoredTheme, getInitialTheme, bootTheme].map(String).join('\n') + `\nbootTheme('${fallback}');`;

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem('theme', theme);
  } catch {
    /* хранилище недоступно — тема действует до конца сессии */
  }
}
