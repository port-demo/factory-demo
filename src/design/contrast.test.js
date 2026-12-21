import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// WCAG AA contrast of the theme tokens: 4.5:1 for text, 3:1 for borders, focus rings and large text.
const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const token = (name) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\b`))
  assert.ok(m, `token --${name} must be a solid #rrggbb value`)
  return m[1]
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const TEXT = 4.5
const NON_TEXT = 3
const surfaces = ['anchor-background-primary', 'anchor-background-dim', 'anchor-background-dim2']

const pairs = []
for (const surface of surfaces) {
  for (const fg of ['anchor-text-high', 'anchor-text-medium', 'anchor-text-link']) pairs.push([fg, surface, TEXT])
  pairs.push(['anchor-text-low', surface, TEXT]) // disabled text is held to AA too
  if (surface !== 'anchor-background-dim2') pairs.push(['anchor-border-low', surface, NON_TEXT]) // cards sit on primary and dim
  pairs.push(['anchor-border-medium', surface, NON_TEXT])
  pairs.push(['anchor-border-high', surface, NON_TEXT])
  pairs.push(['anchor-focus', surface, NON_TEXT])
  pairs.push(['anchor-primary', surface, NON_TEXT])
  pairs.push(['anchor-gold-high', surface, TEXT])
  pairs.push(['anchor-alert', surface, TEXT])
}
for (const bg of ['anchor-primary', 'anchor-background-button-contained-hover', 'anchor-background-button-contained-pressed']) {
  pairs.push(['anchor-text-contrast-high', bg, TEXT])
}
pairs.push(['anchor-text-low', 'anchor-background-disabled', TEXT])
for (const hue of ['emerald', 'gold', 'steel', 'grey']) pairs.push([`anchor-${hue}-high`, `anchor-${hue}-low`, TEXT])

for (const [fg, bg, min] of pairs) {
  test(`${fg} on ${bg} has at least ${min}:1 contrast`, () => {
    const r = ratio(token(fg), token(bg))
    assert.ok(r >= min, `${fg} on ${bg} is ${r.toFixed(2)}:1, needs ${min}:1`)
  })
}
