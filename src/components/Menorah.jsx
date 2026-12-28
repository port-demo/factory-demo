// Decorative hanukkiah: eight candles and a taller shamash in the middle, all lit.
// Inline like the Port glyph. Hidden from screen readers; the toggle already says the mode.
const CANDLES = [3, 7, 11, 15]
const ALL_CANDLES = [...CANDLES, ...CANDLES.map((x) => 40 - x)]

export default function Menorah({ size = 28 }) {
  return (
    <svg className="menorah" width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {ALL_CANDLES.map((x) => (
          <path key={x} d={`M${x} 18V27`} />
        ))}
        <path d="M20 11V35" />
        <path d="M3 28H37" />
        <path d="M12 36H28" />
      </g>
      <g className="menorah-flames">
        {ALL_CANDLES.map((x) => (
          <ellipse key={x} cx={x} cy="13" rx="1.5" ry="2.75" />
        ))}
        <ellipse cx="20" cy="5.5" rx="1.75" ry="3.25" />
      </g>
    </svg>
  )
}
