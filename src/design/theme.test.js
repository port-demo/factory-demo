import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  THEME_KEY,
  applyTheme,
  isTheme,
  otherTheme,
  readStoredTheme,
  resolveTheme,
  saveTheme,
  systemTheme,
} from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => void (data[k] = v), data }
}
const blockedStorage = {
  getItem() {
    throw new Error('blocked')
  },
  setItem() {
    throw new Error('blocked')
  },
}
const media = (dark) => () => ({ matches: dark })

test('only light and dark are valid themes', () => {
  assert.ok(isTheme('light') && isTheme('dark'))
  assert.ok(!isTheme('sepia') && !isTheme(null) && !isTheme(undefined))
})

test('the system setting decides when nothing is saved', () => {
  assert.equal(resolveTheme(null, systemTheme(media(true))), 'dark')
  assert.equal(resolveTheme(null, systemTheme(media(false))), 'light')
})

test('a saved choice wins over the system setting', () => {
  assert.equal(resolveTheme('light', 'dark'), 'light')
  assert.equal(resolveTheme('dark', 'light'), 'dark')
})

test('an invalid saved value falls back to the system setting', () => {
  assert.equal(readStoredTheme(memoryStorage({ [THEME_KEY]: 'purple' })), null)
  assert.equal(resolveTheme(readStoredTheme(memoryStorage({ [THEME_KEY]: 'purple' })), 'dark'), 'dark')
})

test('a choice is saved and read back', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('dark', storage), true)
  assert.equal(storage.data[THEME_KEY], 'dark')
  assert.equal(readStoredTheme(storage), 'dark')
})

test('saving an invalid theme is refused', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('purple', storage), false)
  assert.deepEqual(storage.data, {})
})

test('blocked or missing storage does not throw', () => {
  assert.equal(readStoredTheme(blockedStorage), null)
  assert.equal(saveTheme('dark', blockedStorage), false)
  assert.equal(readStoredTheme(null), null)
  assert.equal(saveTheme('dark', null), false)
})

test('a failing matchMedia falls back to light', () => {
  assert.equal(systemTheme(undefined), 'light')
  assert.equal(
    systemTheme(() => {
      throw new Error('no')
    }),
    'light',
  )
})

test('the toggle flips the theme', () => {
  assert.equal(otherTheme('light'), 'dark')
  assert.equal(otherTheme('dark'), 'light')
})

test('applyTheme sets data-theme on the root element', () => {
  const attrs = {}
  applyTheme('dark', { setAttribute: (k, v) => (attrs[k] = v) })
  assert.deepEqual(attrs, { 'data-theme': 'dark' })
})

test('the inline script in index.html uses the same storage key', () => {
  const html = readFileSync(fileURLToPath(new URL('../../index.html', import.meta.url)), 'utf8')
  assert.ok(html.includes(`getItem('${THEME_KEY}')`))
  assert.ok(html.includes("setAttribute('data-theme'"))
})

// WCAG AA for the dark tokens: parse them out of tokens.css and check the pairs components use.
const css = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8')
const darkBlock = css.slice(css.lastIndexOf(":root[data-theme='dark'] {"))
const parse = (v) => {
  if (v.startsWith('#')) return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1)
  const m = v.match(/rgba?\(([^)]+)\)/)
  const [r, g, b, a = 1] = m[1].split(',').map(Number)
  return [r, g, b, a]
}
const token = (name) => {
  const m = darkBlock.match(new RegExp(`--anchor-${name}:\\s*([^;]+);`))
  assert.ok(m, `dark token ${name} missing`)
  return parse(m[1].trim())
}
const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])).concat(1)
const lum = ([r, g, b]) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const surfaces = ['background-primary', 'background-dim', 'background-dim2'].map((n) => [n, token(n)])

test('dark text meets 4.5:1 on every surface', () => {
  for (const t of ['text-high', 'text-medium', 'text-link']) {
    for (const [name, bg] of surfaces) assert.ok(ratio(over(token(t), bg), bg) >= 4.5, `${t} on ${name}`)
  }
})

test('dark control borders meet 3:1 on every surface', () => {
  for (const t of ['border-medium', 'border-high']) {
    for (const [name, bg] of surfaces) assert.ok(ratio(token(t), bg) >= 3, `${t} on ${name}`)
  }
})

test('dark primary button text meets 4.5:1 in every state', () => {
  const text = token('text-contrast-high')
  for (const bg of ['primary', 'background-button-contained-hover', 'background-button-contained-pressed']) {
    assert.ok(ratio(over(text, token(bg)), token(bg)) >= 4.5, bg)
  }
  assert.ok(ratio(token('primary'), token('background-primary')) >= 3, 'focus ring')
})

test('dark categorical labels meet 4.5:1 on their tint over every surface', () => {
  const hues = [...darkBlock.matchAll(/--anchor-([a-z-]+)-high:/g)].map((m) => m[1]).filter((h) => !/^(text|border)/.test(h))
  assert.ok(hues.length >= 12)
  for (const hue of hues) {
    for (const [name, base] of surfaces) {
      const bg = over(token(`${hue}-low`), base)
      assert.ok(ratio(token(`${hue}-high`), bg) >= 4.5, `${hue} on ${name}`)
    }
  }
})
