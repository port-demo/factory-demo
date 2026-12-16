// Light/dark theme choice. Pure helpers (no DOM access except where a document or storage is passed in),
// so the logic is covered by theme.test.js.
export const THEMES = ['light', 'dark']
export const THEME_STORAGE_KEY = 'port-shop-theme'

export const isTheme = (value) => THEMES.includes(value)

// A saved choice wins; otherwise follow the device colour-scheme setting.
export function resolveTheme(saved, prefersDark) {
  if (isTheme(saved)) return saved
  return prefersDark ? 'dark' : 'light'
}

export const nextTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

// Storage can be missing or throw (private mode, blocked cookies): the theme must still work for the session.
export function readSavedTheme(storage) {
  try {
    const value = storage?.getItem(THEME_STORAGE_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

export function saveTheme(storage, theme) {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    /* not persisted, still applied */
  }
}

export function applyTheme(root, theme) {
  root.dataset.theme = theme
}

// Browser entry point: the saved choice, else the device setting.
export function getInitialTheme() {
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
  return resolveTheme(readSavedTheme(globalThis.localStorage), prefersDark)
}
