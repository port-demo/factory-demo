import test from 'node:test'
import assert from 'node:assert/strict'
import { THEME_KEY, getSavedTheme, getSystemTheme, resolveTheme, saveTheme, applyTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v) }, data }
}
const brokenStorage = {
  getItem() { throw new Error('blocked') },
  setItem() { throw new Error('blocked') },
}
const media = (dark) => (query) => ({ matches: dark && query.includes('dark') })

test('getSavedTheme returns a valid saved value', () => {
  assert.equal(getSavedTheme(memoryStorage({ [THEME_KEY]: 'dark' })), 'dark')
  assert.equal(getSavedTheme(memoryStorage({ [THEME_KEY]: 'light' })), 'light')
})

test('getSavedTheme ignores missing, invalid or unavailable storage', () => {
  assert.equal(getSavedTheme(memoryStorage()), null)
  assert.equal(getSavedTheme(memoryStorage({ [THEME_KEY]: 'purple' })), null)
  assert.equal(getSavedTheme(brokenStorage), null)
  assert.equal(getSavedTheme(null), null)
})

test('getSystemTheme follows prefers-color-scheme', () => {
  assert.equal(getSystemTheme(media(true)), 'dark')
  assert.equal(getSystemTheme(media(false)), 'light')
  assert.equal(getSystemTheme(undefined), 'light')
  assert.equal(getSystemTheme(() => { throw new Error('nope') }), 'light')
})

test('resolveTheme: device setting without a saved choice', () => {
  assert.equal(resolveTheme({ storage: memoryStorage(), matchMedia: media(true) }), 'dark')
  assert.equal(resolveTheme({ storage: memoryStorage(), matchMedia: media(false) }), 'light')
})

test('resolveTheme: a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme({ storage: memoryStorage({ [THEME_KEY]: 'light' }), matchMedia: media(true) }), 'light')
  assert.equal(resolveTheme({ storage: memoryStorage({ [THEME_KEY]: 'dark' }), matchMedia: media(false) }), 'dark')
})

test('resolveTheme falls back to the device setting on invalid or broken storage', () => {
  assert.equal(resolveTheme({ storage: memoryStorage({ [THEME_KEY]: 'x' }), matchMedia: media(true) }), 'dark')
  assert.equal(resolveTheme({ storage: brokenStorage, matchMedia: media(true) }), 'dark')
})

test('saveTheme persists valid themes and survives failures', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('dark', storage), true)
  assert.equal(storage.data[THEME_KEY], 'dark')
  assert.equal(saveTheme('purple', storage), false)
  assert.equal(storage.data[THEME_KEY], 'dark')
  assert.equal(saveTheme('dark', brokenStorage), false)
})

test('applyTheme sets the data-theme attribute on the root', () => {
  const attrs = {}
  const root = { setAttribute: (k, v) => { attrs[k] = v } }
  applyTheme('dark', root)
  assert.equal(attrs['data-theme'], 'dark')
  applyTheme('bogus', root)
  assert.equal(attrs['data-theme'], 'dark')
})
