import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolveTheme, toggleTheme, loadTheme, saveTheme, THEME_STORAGE_KEY } from './index.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => void (data[k] = String(v)), data }
}
const media = (dark) => () => ({ matches: dark })
const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }

test('with no saved choice the theme follows the device setting', () => {
  assert.equal(resolveTheme(null, true), 'dark')
  assert.equal(resolveTheme(null, false), 'light')
  assert.equal(loadTheme({ storage: memoryStorage(), matchMedia: media(true) }), 'dark')
  assert.equal(loadTheme({ storage: memoryStorage(), matchMedia: media(false) }), 'light')
})

test('a saved choice wins over the device setting', () => {
  assert.equal(loadTheme({ storage: memoryStorage({ [THEME_STORAGE_KEY]: 'light' }), matchMedia: media(true) }), 'light')
  assert.equal(loadTheme({ storage: memoryStorage({ [THEME_STORAGE_KEY]: 'dark' }), matchMedia: media(false) }), 'dark')
})

test('a corrupt saved value falls back to the device setting', () => {
  for (const bad of ['', 'purple', '{"a":1}', 'DARK']) {
    assert.equal(loadTheme({ storage: memoryStorage({ [THEME_STORAGE_KEY]: bad }), matchMedia: media(true) }), 'dark')
  }
})

test('blocked storage or missing matchMedia never throws and falls back to light or the device setting', () => {
  assert.equal(loadTheme({ storage: blocked, matchMedia: media(true) }), 'dark')
  assert.equal(loadTheme({ storage: null, matchMedia: null }), 'light')
  assert.equal(loadTheme({ storage: memoryStorage(), matchMedia: () => { throw new Error('nope') } }), 'light')
})

test('saveTheme stores a valid theme and survives blocked storage', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('dark', storage), true)
  assert.equal(storage.data[THEME_STORAGE_KEY], 'dark')
  assert.equal(loadTheme({ storage, matchMedia: media(false) }), 'dark')
  assert.equal(saveTheme('purple', storage), false)
  assert.equal(storage.data[THEME_STORAGE_KEY], 'dark')
  assert.equal(saveTheme('dark', blocked), false)
  assert.equal(saveTheme('dark', null), false)
})

test('toggleTheme flips between light and dark', () => {
  assert.equal(toggleTheme('light'), 'dark')
  assert.equal(toggleTheme('dark'), 'light')
})

test('index.html sets the theme before first paint with the same storage key', () => {
  const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8')
  assert.ok(html.includes(`'${THEME_STORAGE_KEY}'`), 'inline script must read the same storage key')
  assert.ok(html.indexOf('data-theme') !== -1 || html.includes('dataset.theme'))
})
