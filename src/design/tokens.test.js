import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// WCAG AA in the dark theme: 4.5:1 for text, 3:1 for control boundaries and focus rings.
const css = readFileSync(join(fileURLToPath(import.meta.url), '..', 'tokens.css'), 'utf8')

const block = (selector) => {
  const start = css.indexOf(selector + ' {')
  assert.ok(start >= 0, selector)
  return css.slice(start, css.indexOf('\n}', start))
}
const declarations = (text) => Object.fromEntries([...text.matchAll(/(--[\w-]+):\s*([^;]+?);/g)].map((m) => [m[1], m[2]]))
const light = declarations(block(':root'))
const dark = { ...light, ...declarations(block(":root[data-theme='dark']")) }

const parse = (value, tokens) => {
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (ref) return parse(tokens[ref[1]], tokens)
  const hex = value.match(/^#([0-9a-f]{6})$/i)
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1)
  const rgba = value.match(/^rgba?\(([^)]+)\)$/)
  assert.ok(rgba, `cannot parse ${value}`)
  const [r, g, b, a = 1] = rgba[1].split(',').map(Number)
  return [r, g, b, a]
}
const over = ([r, g, b, a], [br, bg, bb]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)]
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (tokens, fg, bg) => {
  const back = parse(tokens[bg], tokens).slice(0, 3)
  const l1 = luminance(over(parse(tokens[fg], tokens), back))
  const l2 = luminance(back)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}
// A tinted category background is drawn over the card surface.
const flat = (tokens, low) => {
  const surface = parse(tokens['--anchor-background-primary'], tokens)
  const rgb = over(parse(tokens[low], tokens), surface)
  return { ...tokens, '--flat': `rgb(${rgb.join(',')})` }
}

const HUES = ['purple', 'ocean-blue', 'blue', 'turquoise', 'green', 'lime', 'yellow', 'orange', 'brown', 'red', 'pink', 'grey']

// Light is unchanged by this work (some of its pressed/border values are below AA; redesigning them is out of scope).
for (const [name, tokens] of [['dark', dark]]) {
  test(`${name}: text meets 4.5:1 on its surfaces`, () => {
    for (const bg of ['--anchor-background-primary', '--anchor-background-dim', '--anchor-background-dim2']) {
      for (const fg of ['--anchor-text-high', '--anchor-text-medium']) {
        assert.ok(ratio(tokens, fg, bg) >= 4.5, `${fg} on ${bg}: ${ratio(tokens, fg, bg).toFixed(2)}`)
      }
    }
    assert.ok(ratio(tokens, '--anchor-text-link', '--anchor-background-primary') >= 4.5)
  })

  test(`${name}: buttons and category labels meet contrast`, () => {
    for (const bg of ['--anchor-primary', '--anchor-background-button-contained-hover', '--anchor-background-button-contained-pressed']) {
      assert.ok(ratio(tokens, '--anchor-text-contrast-high', bg) >= 4.5, `button text on ${bg}`)
    }
    for (const hue of HUES) {
      const t = flat(tokens, `--anchor-${hue}-low`)
      assert.ok(ratio(t, `--anchor-${hue}-high`, '--flat') >= 4.5, `${hue} label: ${ratio(t, `--anchor-${hue}-high`, '--flat').toFixed(2)}`)
    }
  })

  test(`${name}: control borders and focus ring meet 3:1`, () => {
    for (const bg of ['--anchor-background-primary', '--anchor-background-dim']) {
      assert.ok(ratio(tokens, '--anchor-border-medium', bg) >= 3, `border-medium on ${bg}`)
      assert.ok(ratio(tokens, '--anchor-primary', bg) >= 3, `focus ring on ${bg}`)
    }
  })
}
