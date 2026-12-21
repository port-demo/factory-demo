import { useEffect, useState } from 'react'

// Demo aid on the buggy baseline: a corner "i" that lists the known bugs.
// The list is not in the repo. The baseline deploy writes bugs.json next to index.html;
// anywhere else the file is missing and this renders nothing.
export default function BugInfo() {
  const [bugs, setBugs] = useState([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}bugs.json`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => Array.isArray(list) && setBugs(list))
      .catch(() => {})
  }, [])

  if (bugs.length === 0) return null

  return (
    <div className="bug-info">
      {open && (
        <section className="bug-info-panel" role="dialog" aria-label="Known bugs in this demo">
          <h2>Known bugs ({bugs.length})</h2>
          <ol>
            {bugs.map((b, i) => (
              <li key={i}>
                {b.title}
                {b.where && <span className="bug-where"> {b.where}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}
      <button
        type="button"
        className="bug-info-button"
        aria-label="Known bugs in this demo"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        i
      </button>
    </div>
  )
}
