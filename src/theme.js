// Theme choice: read, save and apply. Storage and matchMedia are injectable so the logic is testable.
// index.html has a tiny inline copy of the read step (same key and values) to set the theme before first paint.
export const THEME_KEY = 'port-shop-theme'
export const THEMES = ['light', 'dark']

const isTheme = (value) => THEMES.includes(value)

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null // access itself can throw, e.g. when storage is blocked
  }
}

// The saved choice, or null when nothing valid is saved or storage is unavailable.
export function getSavedTheme(storage = defaultStorage()) {
  try {
    const value = storage?.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

// The device setting (prefers-color-scheme).
export function getSystemTheme(matchMedia = globalThis.matchMedia?.bind(globalThis)) {
  try {
    return matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// A saved choice wins over the device setting.
export function resolveTheme({ storage, matchMedia } = {}) {
  return getSavedTheme(storage) ?? getSystemTheme(matchMedia)
}

// Returns false when the choice could not be saved; the theme still works for the session.
export function saveTheme(theme, storage = defaultStorage()) {
  if (!isTheme(theme)) return false
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function applyTheme(theme, root = globalThis.document?.documentElement) {
  if (root && isTheme(theme)) root.setAttribute('data-theme', theme)
}
