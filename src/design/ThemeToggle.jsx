import { useEffect, useState } from 'react'
import Button from './Button.jsx'
import { applyTheme, otherTheme, readStoredTheme, resolveTheme, saveTheme, systemTheme } from './theme.js'

// Header toggle between light and dark. Until the shopper uses it, the app follows the device setting live.
export default function ThemeToggle() {
  const [stored, setStored] = useState(() => readStoredTheme())
  const [system, setSystem] = useState(() => systemTheme())
  const theme = resolveTheme(stored, system)

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!query) return undefined
    const onChange = () => setSystem(systemTheme())
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => applyTheme(theme), [theme])

  const toggle = () => {
    const next = otherTheme(theme)
    saveTheme(next)
    setStored(next)
  }

  return (
    <Button size="small" className="theme-toggle" aria-pressed={theme === 'dark'} onClick={toggle}>
      Dark mode: {theme === 'dark' ? 'On' : 'Off'}
    </Button>
  )
}
