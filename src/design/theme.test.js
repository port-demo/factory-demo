import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolveTheme, nextTheme, readSavedTheme, saveTheme, applyTheme, THEME_STORAGE_KEY } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v }, data }
}

test('with no saved choice the theme follows the device setting', () => {
  assert.equal(resolveTheme(null, true), 'dark')
  assert.equal(resolveTheme(null, false), 'light')
  assert.equal(resolveTheme(undefined, true), 'dark')
})

test('a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme('light', true), 'light')
  assert.equal(resolveTheme('dark', false), 'dark')
})

test('an invalid saved value is ignored', () => {
  assert.equal(resolveTheme('blue', true), 'dark')
  assert.equal(readSavedTheme(memoryStorage({ [THEME_STORAGE_KEY]: 'blue' })), null)
})

test('nextTheme switches in both directions', () => {
  assert.equal(nextTheme('light'), 'dark')
  assert.equal(nextTheme('dark'), 'light')
})

test('the choice is saved and read back', () => {
  const s = memoryStorage()
  assert.equal(readSavedTheme(s), null)
  saveTheme(s, 'dark')
  assert.equal(readSavedTheme(s), 'dark')
})

test('missing or throwing storage does not break the theme', () => {
  const broken = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  assert.equal(readSavedTheme(broken), null)
  assert.doesNotThrow(() => saveTheme(broken, 'dark'))
  assert.equal(readSavedTheme(undefined), null)
  assert.doesNotThrow(() => saveTheme(undefined, 'dark'))
})

test('applyTheme sets data-theme on the root element', () => {
  const root = { dataset: {} }
  applyTheme(root, 'dark')
  assert.equal(root.dataset.theme, 'dark')
})

// ---- WCAG AA contrast of the semantic tokens in both themes ----

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const block = (selector) => css.slice(css.indexOf(selector)).match(/\{([\s\S]*?)\n\}/)[1]
const parseVars = (body) => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+?);/g)].map((m) => [m[1], m[2].trim()]))
const light = parseVars(block(':root {'))
const dark = { ...light, ...parseVars(block(":root[data-theme='dark']")) }

function color(vars, value) {
  const ref = value.match(/^var\((--[\w-]+)\)$/)
  if (ref) return color(vars, vars[ref[1]])
  let m = value.match(/^#([0-9a-f]{6})$/i)
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).concat(1)
  m = value.match(/^rgba?\(([^)]+)\)$/)
  if (m) { const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1] }
  throw new Error('unsupported colour ' + value)
}
const over = ([r, g, b, a], [br, bg, bb]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)]
const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const solid = (vars, token, base = [255, 255, 255]) => over(color(vars, vars[token]), base)
function contrast(vars, fg, bg) {
  const back = solid(vars, bg)
  const front = over(color(vars, vars[fg]), back)
  const [hi, lo] = [lum(front), lum(back)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

for (const [name, vars] of [['light', light], ['dark', dark]]) {
  test(`${name} theme: body text meets 4.5:1 on cards and app background`, () => {
    for (const bg of ['--anchor-background-primary', '--anchor-background-dim', '--anchor-background-dim2']) {
      for (const fg of ['--anchor-text-high', '--anchor-text-medium']) {
        assert.ok(contrast(vars, fg, bg) >= 4.5, `${fg} on ${bg}: ${contrast(vars, fg, bg).toFixed(2)}`)
      }
    }
  })

  test(`${name} theme: link, alert and primary button text meet 4.5:1`, () => {
    for (const fg of ['--anchor-text-link', '--anchor-alert']) {
      assert.ok(contrast(vars, fg, '--anchor-background-primary') >= 4.5, fg)
    }
    assert.ok(contrast(vars, '--anchor-text-contrast-high', '--anchor-primary') >= 4.5, 'primary button label')
  })

  test(`${name} theme: label text meets 4.5:1 on its tinted background`, () => {
    const hues = ['purple', 'ocean-blue', 'blue', 'turquoise', 'green', 'lime', 'yellow', 'orange', 'brown', 'red', 'pink', 'grey']
    for (const high of hues.map((h) => `--anchor-${h}-high`)) {
      const low = high.replace(/-high$/, '-low')
      const tinted = over(color(vars, vars[low]), solid(vars, '--anchor-background-primary'))
      const fg = color(vars, vars[high])
      const [hi, lo] = [lum(fg), lum(tinted)].sort((x, y) => y - x)
      assert.ok((hi + 0.05) / (lo + 0.05) >= 4.5, `${high}: ${((hi + 0.05) / (lo + 0.05)).toFixed(2)}`)
    }
  })
}
