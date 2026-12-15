import Button from './Button.jsx'

// Header toggle. The label names the current mode; the accessible name says what a click does.
export default function ThemeToggle({ theme, onToggle }) {
  const target = theme === 'dark' ? 'light' : 'dark'
  return (
    <Button size="small" onClick={onToggle} aria-label={`Switch to ${target} mode`} title={`Switch to ${target} mode`}>
      {theme === 'dark' ? 'Dark' : 'Light'}
    </Button>
  )
}
