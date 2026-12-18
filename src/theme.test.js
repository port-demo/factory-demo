import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { THEME_KEY, applyTheme, getStoredTheme, getSystemTheme, resolveTheme, saveTheme, subscribeToSystemTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v) }, data }
}
const blockedStorage = () => ({
  getItem: () => { throw new Error('blocked') },
  setItem: () => { throw new Error('blocked') },
})
const win = (dark) => ({ matchMedia: () => ({ matches: dark }) })

test('default follows the device setting when nothing is saved', () => {
  assert.equal(resolveTheme({ storage: memoryStorage(), win: win(true) }), 'dark')
  assert.equal(resolveTheme({ storage: memoryStorage(), win: win(false) }), 'light')
})

test('a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme({ storage: memoryStorage({ [THEME_KEY]: 'light' }), win: win(true) }), 'light')
  assert.equal(resolveTheme({ storage: memoryStorage({ [THEME_KEY]: 'dark' }), win: win(false) }), 'dark')
})

test('the choice persists: what is saved is read back', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('dark', storage), true)
  assert.equal(storage.data[THEME_KEY], 'dark')
  assert.equal(getStoredTheme(storage), 'dark')
})

test('invalid saved data falls back to the device setting', () => {
  const storage = memoryStorage({ [THEME_KEY]: 'purple' })
  assert.equal(getStoredTheme(storage), null)
  assert.equal(resolveTheme({ storage, win: win(true) }), 'dark')
})

test('blocked storage does not throw and falls back to the device setting', () => {
  assert.equal(getStoredTheme(blockedStorage()), null)
  assert.equal(saveTheme('dark', blockedStorage()), false)
  assert.equal(resolveTheme({ storage: blockedStorage(), win: win(true) }), 'dark')
  assert.equal(resolveTheme({ storage: null, win: win(false) }), 'light')
})

test('missing matchMedia falls back to light', () => {
  assert.equal(getSystemTheme({}), 'light')
  assert.equal(getSystemTheme(undefined), 'light')
})

test('saveTheme rejects unknown themes', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('purple', storage), false)
  assert.deepEqual(storage.data, {})
})

test('applyTheme sets data-theme on the root element', () => {
  const attrs = {}
  const root = { setAttribute: (k, v) => { attrs[k] = v } }
  applyTheme('dark', root)
  assert.equal(attrs['data-theme'], 'dark')
  applyTheme('nope', root)
  assert.equal(attrs['data-theme'], 'dark')
})

test('subscribeToSystemTheme reports device changes and unsubscribes', () => {
  let handler
  const query = { matches: false, addEventListener: (_, h) => { handler = h }, removeEventListener: () => { handler = null } }
  const seen = []
  const off = subscribeToSystemTheme((t) => seen.push(t), { matchMedia: () => query })
  query.matches = true
  handler()
  assert.deepEqual(seen, ['dark'])
  off()
  assert.equal(handler, null)
  assert.equal(typeof subscribeToSystemTheme(() => {}, {}), 'function')
})

test('index.html sets the theme before first paint with the same storage key and attribute', () => {
  const html = readFileSync(join(fileURLToPath(import.meta.url), '..', '..', 'index.html'), 'utf8')
  const inline = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? ''
  assert.ok(inline.includes(`'${THEME_KEY}'`))
  assert.ok(inline.includes("'data-theme'"))
  assert.ok(html.indexOf('<script>') < html.indexOf('src/main.jsx'))
})

// ---------- Contrast (WCAG AA, 4.5:1) in both themes ----------

const css = readFileSync(join(fileURLToPath(import.meta.url), '..', 'design', 'tokens.css'), 'utf8')
const block = (selector) => css.slice(css.indexOf(selector)).match(/\{([\s\S]*?)\n\}/)[1]
const parse = (body) => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
const light = parse(block(':root {'))
const dark = { ...light, ...parse(block(":root[data-theme='dark']")) }

const toRgba = (value, tokens) => {
  const v = value.replace(/var\((--[\w-]+)\)/, (_, name) => tokens[name])
  if (v.startsWith('var(')) return toRgba(v, tokens)
  if (v.startsWith('#')) {
    const h = v.length === 4 ? [...v.slice(1)].map((c) => c + c).join('') : v.slice(1)
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1)
  }
  const [r, g, b, a = 1] = v.match(/rgba?\(([^)]+)\)/)[1].split(',').map(Number)
  return [r, g, b, a]
}
const over = ([r, g, b, a], [br, bg, bb]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)]
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (tokens, fg, bg) => {
  const back = over(toRgba(tokens[bg], tokens), [255, 255, 255])
  const front = over(toRgba(tokens[fg], tokens), back)
  const [hi, lo] = [luminance(front), luminance(back)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}
// Tinted label backgrounds sit on the card surface.
const tintRatio = (tokens, hue) => {
  const card = over(toRgba(tokens['--anchor-background-primary'], tokens), [255, 255, 255])
  const back = over(toRgba(tokens[`--anchor-${hue}-low`], tokens), card)
  const front = toRgba(tokens[`--anchor-${hue}-high`], tokens).slice(0, 3)
  const [hi, lo] = [luminance(front), luminance(back)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

for (const [name, tokens] of [['light', light], ['dark', dark]]) {
  test(`${name} theme: text and controls meet 4.5:1`, () => {
    for (const bg of ['--anchor-background-primary', '--anchor-background-dim', '--anchor-background-dim2']) {
      for (const fg of ['--anchor-text-high', '--anchor-text-medium']) {
        assert.ok(ratio(tokens, fg, bg) >= 4.5, `${fg} on ${bg}: ${ratio(tokens, fg, bg).toFixed(2)}`)
      }
    }
    assert.ok(ratio(tokens, '--anchor-text-contrast-high', '--anchor-primary') >= 4.5, 'contained button text')
    assert.ok(ratio(tokens, '--anchor-text-link', '--anchor-background-primary') >= 4.5, 'link')
    assert.ok(ratio(tokens, '--anchor-primary', '--anchor-background-primary') >= 4.5, 'focus ring on card')
    assert.ok(ratio(tokens, '--anchor-primary', '--anchor-background-dim') >= 4.5, 'focus ring on page')
    assert.ok(ratio(tokens, '--anchor-green-high', '--anchor-background-primary') >= 4.5, 'shipping unlocked text')
    for (const hue of ['purple', 'ocean-blue', 'blue', 'turquoise', 'green', 'lime', 'yellow', 'orange', 'brown', 'red', 'pink', 'grey']) {
      assert.ok(tintRatio(tokens, hue) >= 4.5, `${hue} label: ${tintRatio(tokens, hue).toFixed(2)}`)
    }
  })
}
