import Button from './Button.jsx'

// Dark mode switch. aria-pressed carries the state for assistive tech; the On/Off text shows it to everyone.
export default function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark'
  return (
    <Button size="small" aria-pressed={dark} onClick={onToggle}>
      Dark mode <span className="counter">{dark ? 'On' : 'Off'}</span>
    </Button>
  )
}
