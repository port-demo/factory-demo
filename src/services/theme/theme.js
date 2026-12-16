// Pure theme rules. Storage and matchMedia are passed in, so this runs (and is tested) without a browser.
export const THEMES = ['light', 'dark']
export const THEME_KEY = 'port-shop-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

export const isTheme = (value) => THEMES.includes(value)
export const nextTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

// The device theme. Anything unexpected (no matchMedia, it throws) counts as light.
export function systemTheme(matchMedia) {
  try {
    return matchMedia?.(DARK_QUERY)?.matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// The saved theme, or null when it is missing, invalid, or storage is blocked.
export function readTheme(storage) {
  try {
    const value = storage?.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

// Returns true when the choice was saved; false when it is invalid or storage is blocked.
export function saveTheme(theme, storage) {
  if (!isTheme(theme)) return false
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

// The saved choice wins over the device theme.
export const getInitialTheme = ({ storage, matchMedia } = {}) => readTheme(storage) ?? systemTheme(matchMedia)

// Sets data-theme on the root element; tokens.css does the rest.
export function applyTheme(theme, root) {
  if (!isTheme(theme) || !root) return false
  root.dataset.theme = theme
  return true
}
