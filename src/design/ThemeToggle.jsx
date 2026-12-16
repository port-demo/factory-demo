import Button from './Button.jsx'
import { toggleCaption } from './theme.js'

// Header button. Its caption is the mode a click switches to ("Dark" in light mode, "Light" in dark mode).
export default function ThemeToggle({ theme, onToggle }) {
  return (
    <Button size="small" onClick={onToggle} data-testid="theme-toggle">
      {toggleCaption(theme)}
    </Button>
  )
}
