// Light/dark theme logic. Pure functions, so they are tested without a browser.
// The same rules are inlined in index.html to set the theme before first paint.
export const THEME_KEY = 'shop-theme'
export const LIGHT = 'light'
export const DARK = 'dark'

const isTheme = (v) => v === LIGHT || v === DARK

// A saved choice always wins; otherwise follow the device setting.
export function resolveTheme(stored, prefersDark) {
  if (isTheme(stored)) return stored
  return prefersDark ? DARK : LIGHT
}

export const otherTheme = (theme) => (theme === DARK ? LIGHT : DARK)

// The caption names the mode the toggle will switch to.
export const toggleCaption = (theme) => (theme === DARK ? 'Light' : 'Dark')

// Storage can be blocked or full: reading falls back to "nothing saved", saving is best effort.
export function readStoredTheme(storage) {
  try {
    const v = storage.getItem(THEME_KEY)
    return isTheme(v) ? v : null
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
