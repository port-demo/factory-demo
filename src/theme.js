// Light/dark theme: the choice lives in localStorage, the default follows the device setting.
// Storage and window are passed in so the logic is testable and survives blocked storage.
export const THEME_KEY = 'port-shop-theme'
export const THEMES = ['light', 'dark']
const DARK_QUERY = '(prefers-color-scheme: dark)'

const isTheme = (value) => THEMES.includes(value)

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null // access itself throws when storage is blocked
  }
}

export function getStoredTheme(storage = defaultStorage()) {
  try {
    const value = storage?.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

export function getSystemTheme(win = globalThis.window) {
  try {
    return win?.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// A saved choice wins over the device setting.
export function resolveTheme({ storage = defaultStorage(), win = globalThis.window } = {}) {
  return getStoredTheme(storage) ?? getSystemTheme(win)
}

// Returns false when the choice could not be saved (blocked storage); the theme still applies for this visit.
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

export function subscribeToSystemTheme(onChange, win = globalThis.window) {
  let query
  try {
    query = win?.matchMedia?.(DARK_QUERY)
  } catch {
    return () => {}
  }
  if (!query?.addEventListener) return () => {}
  const handler = () => onChange(query.matches ? 'dark' : 'light')
  query.addEventListener('change', handler)
  return () => query.removeEventListener('change', handler)
}
