// theme-service public API. Other code imports from here only, never from ./theme.js.
import * as rules from './theme.js'

export { THEMES, THEME_KEY, isTheme, nextTheme } from './theme.js'

// Reading window.localStorage itself can throw when storage is blocked.
const browserStorage = () => {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

export const getInitialTheme = () =>
  rules.getInitialTheme({ storage: browserStorage(), matchMedia: globalThis.matchMedia?.bind(globalThis) })
export const saveTheme = (theme) => rules.saveTheme(theme, browserStorage())
export const applyTheme = (theme) => rules.applyTheme(theme, globalThis.document?.documentElement)
