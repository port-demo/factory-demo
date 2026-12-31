import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { THEME_KEY, resolveTheme, readSavedTheme, saveTheme, applyTheme, otherTheme } from './theme.js'

const fakeWindow = ({ saved, dark = false, storage } = {}) => ({
  localStorage:
    storage ?? {
      getItem: (k) => (k === THEME_KEY ? (saved ?? null) : null),
      setItem() {},
    },
  matchMedia: (q) => ({ matches: q === '(prefers-color-scheme: dark)' && dark }),
})

test('with no saved choice the theme follows the device setting', () => {
  assert.equal(resolveTheme(fakeWindow({ dark: true })), 'dark')
  assert.equal(resolveTheme(fakeWindow({ dark: false })), 'light')
})

test('a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme(fakeWindow({ saved: 'light', dark: true })), 'light')
  assert.equal(resolveTheme(fakeWindow({ saved: 'dark', dark: false })), 'dark')
})

test('an unknown saved value falls back to the device setting', () => {
  assert.equal(readSavedTheme(fakeWindow({ saved: 'purple' })), null)
  assert.equal(resolveTheme(fakeWindow({ saved: 'purple', dark: true })), 'dark')
})

test('blocked storage does not throw and falls back to the device setting', () => {
  const throwing = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  assert.equal(resolveTheme(fakeWindow({ storage: throwing, dark: true })), 'dark')
  assert.equal(saveTheme('dark', fakeWindow({ storage: throwing })), false)
  const noAccess = { matchMedia: () => ({ matches: false }) }
  Object.defineProperty(noAccess, 'localStorage', { get() { throw new Error('denied') } })
  assert.equal(resolveTheme(noAccess), 'light')
  assert.equal(saveTheme('dark', noAccess), false)
})

test('saveTheme stores only valid themes', () => {
  const stored = {}
  const win = fakeWindow({ storage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => (stored[k] = v) } })
  assert.equal(saveTheme('dark', win), true)
  assert.equal(stored[THEME_KEY], 'dark')
  assert.equal(saveTheme('purple', win), false)
  assert.equal(stored[THEME_KEY], 'dark')
})

test('applyTheme sets the theme attribute and ignores unknown values', () => {
  const attrs = {}
  const root = { setAttribute: (k, v) => (attrs[k] = v) }
  applyTheme('dark', root)
  assert.equal(attrs['data-theme'], 'dark')
  applyTheme('purple', root)
  assert.equal(attrs['data-theme'], 'dark')
})

test('otherTheme flips between light and dark', () => {
  assert.equal(otherTheme('dark'), 'light')
  assert.equal(otherTheme('light'), 'dark')
})

test('the inline script in index.html uses the same storage key', () => {
  const html = readFileSync(join(fileURLToPath(import.meta.url), '..', '..', '..', 'index.html'), 'utf8')
  assert.ok(html.includes("'" + THEME_KEY + "'"))
  assert.ok(html.includes('data-theme'))
})
