// Light/dark theme: pure helpers, so the logic is testable without a browser.
// The choice is one value in local storage on this device. Light is the default; the device
// color setting is deliberately ignored.
export const THEME_KEY = 'shop-theme'
export const LIGHT = 'light'
export const DARK = 'dark'

// window.localStorage can throw (blocked storage, private browsing), so reaching it is guarded too.
export function getStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function readTheme(storage) {
  try {
    return storage?.getItem(THEME_KEY) === DARK ? DARK : LIGHT
  } catch {
    return LIGHT
  }
}

export function saveTheme(storage, theme) {
  try {
    if (!storage) return false
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export const otherTheme = (theme) => (theme === DARK ? LIGHT : DARK)

export function applyTheme(root, theme) {
  root.dataset.theme = theme
}
