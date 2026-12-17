import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { THEME_KEY, applyTheme, nextTheme, readStoredTheme, resolveTheme, saveTheme, systemTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v) }, data }
}
const media = (dark) => () => ({ matches: dark })
const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }

test('with no saved choice the theme follows the device setting', () => {
  assert.equal(resolveTheme({ storage: memoryStorage(), matchMedia: media(true) }), 'dark')
  assert.equal(resolveTheme({ storage: memoryStorage(), matchMedia: media(false) }), 'light')
})

test('a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme({ storage: memoryStorage({ [THEME_KEY]: 'light' }), matchMedia: media(true) }), 'light')
  assert.equal(resolveTheme({ storage: memoryStorage({ [THEME_KEY]: 'dark' }), matchMedia: media(false) }), 'dark')
})

test('a saved choice persists across reloads', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme(storage, 'dark'), true)
  assert.equal(readStoredTheme(storage), 'dark')
  assert.equal(resolveTheme({ storage, matchMedia: media(false) }), 'dark')
})

test('an unknown saved value is ignored', () => {
  assert.equal(readStoredTheme(memoryStorage({ [THEME_KEY]: 'purple' })), null)
})

test('blocked or missing storage does not throw and falls back to the device setting', () => {
  assert.equal(saveTheme(blocked, 'dark'), false)
  assert.equal(readStoredTheme(blocked), null)
  assert.equal(readStoredTheme(null), null)
  assert.equal(resolveTheme({ storage: blocked, matchMedia: media(true) }), 'dark')
  assert.equal(resolveTheme({ storage: null, matchMedia: undefined }), 'light')
  assert.equal(systemTheme(() => { throw new Error('no matchMedia') }), 'light')
})

test('toggling flips the theme and applyTheme sets it on the root element', () => {
  assert.equal(nextTheme('light'), 'dark')
  assert.equal(nextTheme('dark'), 'light')
  const root = { dataset: {} }
  applyTheme(root, 'dark')
  assert.equal(root.dataset.theme, 'dark')
})

test('index.html sets the theme early, with the same storage key', () => {
  const html = readFileSync(join(fileURLToPath(import.meta.url), '..', '..', '..', 'index.html'), 'utf8')
  assert.ok(html.includes(`'${THEME_KEY}'`))
  assert.ok(html.indexOf(`'${THEME_KEY}'`) < html.indexOf('/src/main.jsx'))
})
