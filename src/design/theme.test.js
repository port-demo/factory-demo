import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = join(fileURLToPath(import.meta.url), '..')
const tokens = readFileSync(join(DIR, 'tokens.css'), 'utf8')
const token = (name) => tokens.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim()

const channel = (v) => {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

test('page background is lemon yellow', () => {
  assert.equal(token('anchor-background-dim').toLowerCase(), '#fff44f')
})

test('cards and panels stay white and the primary action stays black', () => {
  assert.equal(token('anchor-background-primary'), '#ffffff')
  assert.equal(token('anchor-primary'), '#000000')
})

test('body text on the yellow background has contrast of at least 4.5:1', () => {
  const bg = rgb(token('anchor-background-dim'))
  // text-high is black at 90% opacity; text-medium is black at 60%.
  for (const alpha of [0.9, 0.6]) {
    const text = bg.map((c) => c * (1 - alpha))
    assert.ok(contrast(text, bg) >= 4.5, `black at ${alpha} on yellow`)
  }
})
