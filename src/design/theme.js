// Theme choice: light or dark. A saved choice wins over the device setting (prefers-color-scheme).
// Pure functions, so they are testable without a browser. index.html runs the same logic inline
// before first paint; theme.test.js checks that it uses the same storage key.
export const THEME_KEY = 'shop-theme'
export const THEMES = ['light', 'dark']

const isTheme = (value) => THEMES.includes(value)

// localStorage, or null when the browser blocks it (reading the property can throw).
export function browserStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function readStoredTheme(storage) {
  try {
    const value = storage?.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

export function saveTheme(storage, theme) {
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function systemTheme(matchMedia) {
  try {
    return matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function resolveTheme({ storage, matchMedia }) {
  return readStoredTheme(storage) ?? systemTheme(matchMedia)
}

export const nextTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

export function applyTheme(root, theme) {
  root.dataset.theme = theme
}
