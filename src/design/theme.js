// Light/dark theme: pure helpers, so the rules are testable without a browser.
// The choice is saved under THEME_KEY; without a valid saved value the device setting wins.
// index.html repeats the resolve step in a tiny inline script so the theme is set before first paint.
export const THEME_KEY = 'port-shop-theme'
export const THEMES = ['light', 'dark']

export const isTheme = (value) => THEMES.includes(value)

// saved: the stored value (anything, may be null or invalid). prefersDark: the device setting.
export function resolveTheme(saved, prefersDark) {
  if (isTheme(saved)) return saved
  return prefersDark ? 'dark' : 'light'
}

export const otherTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

// Storage can be blocked (private mode, policies) and can throw on any access.
export function readSavedTheme(storage) {
  try {
    return storage.getItem(THEME_KEY)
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

export function devicePrefersDark(win) {
  try {
    return Boolean(win.matchMedia('(prefers-color-scheme: dark)').matches)
  } catch {
    return false
  }
}

export function applyTheme(root, theme) {
  root.setAttribute('data-theme', theme)
}

// Browser entry: the theme to show now, from storage and the device setting.
export function initialTheme(win = window) {
  let saved = null
  try {
    saved = readSavedTheme(win.localStorage)
  } catch {
    // reading win.localStorage itself can throw when storage is blocked
  }
  return resolveTheme(saved, devicePrefersDark(win))
}

// Browser entry: apply and remember a theme the shopper chose.
export function setTheme(theme, win = window) {
  applyTheme(win.document.documentElement, theme)
  try {
    saveTheme(win.localStorage, theme)
  } catch {
    // blocked storage: the theme still applies for this visit
  }
}
