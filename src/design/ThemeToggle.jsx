import { useState } from 'react'
import Button from './Button.jsx'
import { applyTheme, getInitialTheme, nextTheme, saveTheme } from './theme.js'

const Icon = ({ children }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)
const Moon = () => (
  <Icon>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </Icon>
)
const Sun = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Icon>
)

// Icon button that switches between light and dark. The label names the mode it switches to.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme)
  const target = nextTheme(theme)

  const toggle = () => {
    applyTheme(document.documentElement, target)
    saveTheme(globalThis.localStorage, target)
    setTheme(target)
  }

  return (
    <Button iconOnly size="medium" onClick={toggle} aria-label={`Switch to ${target} mode`} title={`Switch to ${target} mode`}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}
