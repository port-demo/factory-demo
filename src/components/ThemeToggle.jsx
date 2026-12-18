import { useEffect, useState } from 'react'
import Button from '../design/Button.jsx'
import { applyTheme, getStoredTheme, resolveTheme, saveTheme, subscribeToSystemTheme } from '../theme.js'

// Header toggle between the light and dark theme. State is exposed with aria-pressed.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(resolveTheme)

  useEffect(() => applyTheme(theme), [theme])

  // With no saved choice the theme keeps following the device setting.
  useEffect(
    () => subscribeToSystemTheme((system) => { if (!getStoredTheme()) setTheme(system) }),
    [],
  )

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    saveTheme(next)
    setTheme(next)
  }

  return (
    <Button size="small" aria-pressed={theme === 'dark'} onClick={toggle}>
      Dark mode
    </Button>
  )
}
