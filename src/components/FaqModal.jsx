import { useEffect, useRef, useState } from 'react'
import Button from '../design/Button.jsx'
import { FAQS, toggleOpen, nextFocusIndex } from './faq.js'

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export default function FaqModal({ onClose }) {
  const [openIndex, setOpenIndex] = useState(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    // Focus moves in on open and goes back to the element that opened the modal on close.
    const opener = document.activeElement
    dialogRef.current.querySelector('button')?.focus()
    return () => opener?.focus?.()
  }, [])

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
    } else if (e.key === 'Tab') {
      const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
      const next = nextFocusIndex(items.indexOf(document.activeElement), items.length, e.shiftKey)
      if (next >= 0) {
        e.preventDefault()
        items[next].focus()
      }
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="ds-card modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="faq-title"
        ref={dialogRef}
        onKeyDown={onKeyDown}
      >
        <div className="modal-head">
          <h2 id="faq-title">Frequently asked questions</h2>
          <Button size="small" iconOnly aria-label="Close" onClick={onClose}>
            ×
          </Button>
        </div>
        <div className="faq-list">
          {FAQS.map((f, i) => {
            const open = openIndex === i
            return (
              <div className="faq-item" key={f.question}>
                <h3>
                  <button
                    type="button"
                    className="faq-question"
                    id={`faq-q-${i}`}
                    aria-expanded={open}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpenIndex(toggleOpen(openIndex, i))}
                  >
                    {f.question}
                    <span aria-hidden="true">{open ? '−' : '+'}</span>
                  </button>
                </h3>
                <p className="faq-answer" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!open}>
                  {f.answer}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
