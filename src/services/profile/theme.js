// Theme preference: "light" or "dark", kept in the browser's local storage.
// Every function takes its storage / matchMedia as arguments (with browser defaults), so it is testable without a DOM.
// index.html runs a tiny inline copy of loadTheme before first paint; theme.test.js checks it uses the same key.
export const THEMES = ['light', 'dark']
export const THEME_STORAGE_KEY = 'shop-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

const isTheme = (value) => THEMES.includes(value)

const browserStorage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null // access itself can throw when storage is blocked
  }
}
const browserMatchMedia = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia.bind(window) : null)

// The saved choice wins when it is valid; otherwise follow the device setting.
export const resolveTheme = (saved, prefersDark) => (isTheme(saved) ? saved : prefersDark ? 'dark' : 'light')

export const toggleTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

// The theme to show now. Never throws: missing, invalid or blocked storage falls back to the device setting.
export function loadTheme({ storage = browserStorage(), matchMedia = browserMatchMedia() } = {}) {
  let saved = null
  try {
    saved = storage ? storage.getItem(THEME_STORAGE_KEY) : null
  } catch {
    saved = null
  }
  let prefersDark = false
  try {
    prefersDark = matchMedia ? matchMedia(DARK_QUERY).matches : false
  } catch {
    prefersDark = false
  }
  return resolveTheme(saved, prefersDark)
}

// Remember the choice. Returns false (and keeps working) when the theme is invalid or storage is blocked.
export function saveTheme(theme, storage = browserStorage()) {
  if (!isTheme(theme) || !storage) return false
  try {
    storage.setItem(THEME_STORAGE_KEY, theme)
    return true
  } catch {
    return false
  }
}
