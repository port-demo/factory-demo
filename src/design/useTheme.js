import { useCallback, useEffect, useState } from 'react'
import { applyTheme, browserStorage, nextTheme, readStoredTheme, resolveTheme, saveTheme, systemTheme } from './theme.js'

const matchMedia = (query) => window.matchMedia(query)

// Current theme and a toggle. Follows the device setting until the user toggles; after that the
// saved choice wins. Works when storage is blocked: the choice then lasts for the visit only.
export function useTheme() {
  const [theme, setTheme] = useState(() => resolveTheme({ storage: browserStorage(), matchMedia }))
  const [chosen, setChosen] = useState(() => readStoredTheme(browserStorage()) !== null)

  useEffect(() => {
    applyTheme(document.documentElement, theme)
  }, [theme])

  useEffect(() => {
    if (chosen) return undefined
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setTheme(systemTheme(matchMedia))
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [chosen])

  const toggle = useCallback(() => {
    const next = nextTheme(theme)
    saveTheme(browserStorage(), next)
    setChosen(true)
    setTheme(next)
  }, [theme])

  return { theme, toggle }
}
