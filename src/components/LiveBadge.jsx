import Label from '../design/Label.jsx'

// Demo cue: the shop is connected to production.
export default function LiveBadge() {
  return (
    <span role="status" aria-label="Connected to live production">
      <Label hue="emerald" dot>
        Doomstadt live
      </Label>
    </span>
  )
}
