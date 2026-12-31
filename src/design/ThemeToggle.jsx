import { useState } from 'react'
import Button from './Button.jsx'
import { resolveTheme, saveTheme, applyTheme, otherTheme, THEMES } from './theme.js'

const Sun = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <circle cx="8" cy="8" r="3" />
    <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
  </svg>
)
const Moon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7Z" />
  </svg>
)

// Light / dark toggle. The inline script in index.html has already set data-theme before first paint;
// this reads it back, and on click applies and saves the other theme.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    const current = document.documentElement.getAttribute('data-theme')
    return THEMES.includes(current) ? current : resolveTheme()
  })
  const dark = theme === 'dark'

  const toggle = () => {
    const next = otherTheme(theme)
    applyTheme(next)
    saveTheme(next)
    setTheme(next)
  }

  return (
    <Button
      size="small"
      iconOnly
      className="theme-toggle"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
    >
      {dark ? <Moon /> : <Sun />}
    </Button>
  )
}
