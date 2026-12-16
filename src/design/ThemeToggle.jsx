import { useEffect, useState } from 'react'
import Button from './Button.jsx'
import { applyTheme, resolveTheme, saveTheme } from '../theme.js'

// Header toggle. The accessible name stays "Dark mode"; aria-pressed carries the state.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => resolveTheme())

  useEffect(() => applyTheme(theme), [theme])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    saveTheme(next)
  }

  return (
    <Button size="small" className="theme-toggle" aria-pressed={theme === 'dark'} onClick={toggle}>
      Dark mode
    </Button>
  )
}
