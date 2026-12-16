// Theme choice: "light" or "dark". The only data kept is this value, in this browser's local storage.
// The inline script in index.html applies the same rule before first paint (a test keeps the key in sync).
export const THEME_KEY = 'shop-theme'
export const THEMES = ['light', 'dark']

export const isTheme = (value) => THEMES.includes(value)

// Local storage can throw (blocked, private mode) or be missing, so every access is guarded.
export function defaultStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

// The saved choice, or null when there is none, it is invalid, or storage is unavailable.
export function readStoredTheme(storage = defaultStorage()) {
  try {
    const value = storage?.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

// Returns true when the choice was saved.
export function saveTheme(theme, storage = defaultStorage()) {
  if (!isTheme(theme)) return false
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function systemTheme(matchMedia = globalThis.matchMedia) {
  try {
    return matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// A saved choice wins over the device setting.
export const resolveTheme = (stored, system) => (isTheme(stored) ? stored : system)

export const otherTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

export function applyTheme(theme, root = globalThis.document?.documentElement) {
  root?.setAttribute('data-theme', theme)
}
