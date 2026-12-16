import { useEffect, useState } from 'react'
import { formatHeaderDate } from './headerDate.js'

const CHECK_EVERY_MS = 60 * 1000

export default function HeaderDate() {
  const [label, setLabel] = useState(() => formatHeaderDate())

  // Re-check the clock every minute so the date rolls over after local midnight without a reload.
  useEffect(() => {
    const id = setInterval(() => setLabel(formatHeaderDate()), CHECK_EVERY_MS)
    return () => clearInterval(id)
  }, [])

  return <span className="header-date">{label}</span>
}
