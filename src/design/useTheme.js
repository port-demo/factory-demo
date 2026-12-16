import { useCallback, useEffect, useState } from 'react'
import { resolveTheme, otherTheme, readStoredTheme, saveTheme } from './theme.js'

const safeStorage = () => {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

const initialTheme = () => {
  const storage = safeStorage()
  const stored = storage ? readStoredTheme(storage) : null
  const prefersDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches
  return resolveTheme(stored, prefersDark)
}

// Returns the current theme and a toggle. The theme is applied as data-theme on the page root.
export default function useTheme() {
  const [theme, setTheme] = useState(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggle = useCallback(() => {
    const next = otherTheme(theme)
    const storage = safeStorage()
    if (storage) saveTheme(storage, next)
    setTheme(next)
  }, [theme])

  return { theme, toggle }
}
