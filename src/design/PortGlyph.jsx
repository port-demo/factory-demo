// The shop's logo: an original crown over a hooded mask. Inline, so it needs no asset URL and works
// under any Pages sub-path. One color only: it takes the text color of its container.
export default function PortGlyph({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M8 13V5.5L13.5 9.5L18 3.5L22.5 9.5L28 5.5V13H8Z" fill="currentColor" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 15H29V22C29 28 24 32 18 33.5C12 32 7 28 7 22V15ZM11 20L16 22V23.5L11 22V20ZM25 20L20 22V23.5L25 22V20ZM17 26H19V30H17V26Z"
        fill="currentColor"
      />
    </svg>
  )
}
