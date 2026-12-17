import { useState } from 'react'
import Button from './Button.jsx'
import { DARK, getStorage, readTheme, saveTheme, otherTheme, applyTheme } from './theme.js'

// Switches the whole shop between light and dark. aria-pressed carries the state, so the label stays fixed.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => readTheme(getStorage()))

  const toggle = () => {
    const next = otherTheme(theme)
    applyTheme(document.documentElement, next)
    saveTheme(getStorage(), next)
    setTheme(next)
  }

  return (
    <Button size="small" onClick={toggle} aria-pressed={theme === DARK}>
      Dark mode
    </Button>
  )
}
