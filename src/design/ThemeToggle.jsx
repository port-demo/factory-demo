import { useEffect, useState } from 'react'
import Button from './Button.jsx'
import { initialTheme, otherTheme, saveTheme } from './theme.js'

const Sun = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)
const Moon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
)

// Icon-only light/dark switch. The theme lives in the data-theme attribute on <html>,
// which index.html sets before first paint.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(initialTheme)
  const dark = theme === 'dark'

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggle = () => {
    const next = otherTheme(theme)
    saveTheme(next)
    setTheme(next)
  }

  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <Button size="small" iconOnly aria-label={label} title={label} aria-pressed={dark} onClick={toggle}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}
