// Pure helper for the header date; kept free of JSX so it can be unit tested with node --test.
const FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
})

/** "Wed, Dec 16, 2026" in the visitor's local timezone. */
export function formatHeaderDate(date = new Date()) {
  return FORMAT.format(date)
}
