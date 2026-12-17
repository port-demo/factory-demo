import Button from './Button.jsx'

// A toggle button: aria-pressed tells screen readers whether dark mode is on.
export default function ThemeToggle({ theme, onToggle }) {
  return (
    <Button size="small" aria-pressed={theme === 'dark'} onClick={onToggle}>
      Dark mode
    </Button>
  )
}
