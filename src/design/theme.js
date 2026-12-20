// Theme resolution. Pure, so it is unit tested. The inline script in index.html applies the same
// rule before first paint; keep the storage key and attribute name in sync with it.
export const THEME_KEY = 'port-shop-theme'
export const THEMES = ['light', 'dark']

export const isTheme = (value) => THEMES.includes(value)

// A saved choice wins; otherwise follow the device setting. Never throws.
export function resolveTheme(saved, prefersDark) {
  if (isTheme(saved)) return saved
  return prefersDark ? 'dark' : 'light'
}

export const otherTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

export function readSavedTheme(storage = globalThis.localStorage) {
  try {
    return storage.getItem(THEME_KEY)
  } catch {
    return null
  }
}

export function saveTheme(theme, storage = globalThis.localStorage) {
  try {
    storage.setItem(THEME_KEY, theme)
  } catch {
    // Storage is blocked: the choice still applies for this visit.
  }
}

export function devicePrefersDark() {
  try {
    return globalThis.matchMedia('(prefers-color-scheme: dark)').matches
  } catch {
    return false
  }
}

export function initialTheme() {
  return resolveTheme(readSavedTheme(), devicePrefersDark())
}
