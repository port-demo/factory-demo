// Theme logic for the shop: light or dark, saved in the visitor's own browser.
// The inline script in index.html repeats the same rule so the theme is set before first paint;
// theme.test.js checks that it uses the same storage key.
export const THEME_KEY = 'port-shop-theme'
export const THEMES = ['light', 'dark']

const isTheme = (value) => THEMES.includes(value)

// Reading window.localStorage can itself throw (blocked storage), so every access is guarded.
function getStorage(win) {
  try {
    return win?.localStorage ?? null
  } catch {
    return null
  }
}

export function readSavedTheme(win = globalThis.window) {
  try {
    const value = getStorage(win)?.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

export function systemTheme(win = globalThis.window) {
  try {
    return win?.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// A saved choice wins over the device setting. Unknown or unreadable values are ignored.
export function resolveTheme(win = globalThis.window) {
  return readSavedTheme(win) ?? systemTheme(win)
}

export function saveTheme(theme, win = globalThis.window) {
  if (!isTheme(theme)) return false
  try {
    const storage = getStorage(win)
    if (!storage) return false
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function applyTheme(theme, root = globalThis.document?.documentElement) {
  if (isTheme(theme)) root?.setAttribute('data-theme', theme)
}

export const otherTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')
