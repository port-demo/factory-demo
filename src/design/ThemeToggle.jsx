import Button from './Button.jsx'

// Header toggle. The visible text is the current mode and is also the accessible name,
// so screen readers announce "Dark mode: On" / "Dark mode: Off".
export default function ThemeToggle({ theme, onToggle }) {
  return (
    <Button size="small" onClick={onToggle} className="theme-toggle">
      Dark mode: {theme === 'dark' ? 'On' : 'Off'}
    </Button>
  )
}
