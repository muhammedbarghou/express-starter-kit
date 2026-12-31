export const THEME_STORAGE_KEY = 'express-beginner-starter-theme';

export type Theme = 'light' | 'dark';

const DARK_QUERY = '(prefers-color-scheme: dark)';

const isTheme = (value: string | null): value is Theme => value === 'light' || value === 'dark';

/** Reads a saved choice, falling back to the operating system preference. */
export const getPreferredTheme = (
  storage: Pick<Storage, 'getItem'> | undefined = typeof localStorage === 'undefined'
    ? undefined
    : localStorage,
  prefersDark: boolean = typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(DARK_QUERY).matches
): Theme => {
  let saved: string | null = null;
  try {
    saved = storage?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    // Blocked storage should never stop the theme from working.
  }
  return isTheme(saved) ? saved : prefersDark ? 'dark' : 'light';
};

/** Applies the `.dark` class and browser chrome colors to the document. */
export const applyTheme = (theme: Theme, doc: Document = document): void => {
  const root = doc.documentElement;
  const dark = theme === 'dark';
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  doc
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#050a08' : '#fbfbf8');
};

export const saveTheme = (
  theme: Theme,
  storage: Pick<Storage, 'setItem'> | undefined = typeof localStorage === 'undefined'
    ? undefined
    : localStorage
): void => {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // A full or blocked storage just means the choice lasts for this visit.
  }
};

export const toggleTheme = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark');

/** Tracks the OS preference; only called before the visitor picks a theme. */
export const watchSystemTheme = (
  onChange: (theme: Theme) => void,
  win: Window | undefined = typeof window === 'undefined' ? undefined : window
): (() => void) => {
  if (!win || typeof win.matchMedia !== 'function') return () => {};
  const query = win.matchMedia(DARK_QUERY);
  const listener = (event: MediaQueryListEvent): void => onChange(event.matches ? 'dark' : 'light');
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

/** True when the visitor has not made an explicit choice yet. */
export const hasSavedTheme = (
  storage: Pick<Storage, 'getItem'> | undefined = typeof localStorage === 'undefined'
    ? undefined
    : localStorage
): boolean => {
  try {
    return isTheme(storage?.getItem(THEME_STORAGE_KEY) ?? null);
  } catch {
    return false;
  }
};
