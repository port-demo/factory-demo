// theme-service public API. Other code imports from here only, never from ./theme.js.
import { resolveTheme, nextTheme, saveTheme, applyTheme } from './theme.js'

export { THEME_KEY, THEMES, resolveTheme, nextTheme, saveTheme, applyTheme } from './theme.js'

const storage = () => {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

// Browser wrappers: the theme for this visit, and switching it.
export const getTheme = () => resolveTheme(storage(), window.matchMedia?.bind(window))

export function setTheme(theme) {
  applyTheme(document.documentElement, theme)
  saveTheme(storage(), theme)
}
