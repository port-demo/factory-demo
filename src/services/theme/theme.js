// Theme preference: 'light' or 'dark'. A saved choice wins over the device setting.
// Storage and matchMedia are passed in so the rules can be tested without a browser.
export const THEME_KEY = 'port-shop-theme'
export const THEMES = ['light', 'dark']

const isTheme = (v) => THEMES.includes(v)

// The saved choice if there is one, otherwise the device setting, otherwise light.
export function resolveTheme(storage, matchMedia) {
  try {
    const saved = storage?.getItem(THEME_KEY)
    if (isTheme(saved)) return saved
  } catch {
    // Storage blocked: fall through to the device setting.
  }
  try {
    return matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export const nextTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

// Returns false when the choice could not be saved; the theme still applies for this visit.
export function saveTheme(storage, theme) {
  if (!isTheme(theme)) return false
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function applyTheme(root, theme) {
  root.setAttribute('data-theme', theme)
}
