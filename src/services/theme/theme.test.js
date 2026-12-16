import test from 'node:test'
import assert from 'node:assert/strict'
import { THEME_KEY, isTheme, nextTheme, systemTheme, readTheme, saveTheme, getInitialTheme, applyTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => void (data[k] = String(v)), data }
}
const blockedStorage = () => ({
  getItem() { throw new Error('blocked') },
  setItem() { throw new Error('blocked') },
})
const device = (dark) => () => ({ matches: dark })

test('only light and dark are themes', () => {
  assert.ok(isTheme('light') && isTheme('dark'))
  for (const v of ['', 'blue', null, undefined, 1]) assert.equal(isTheme(v), false)
})

test('nextTheme flips between the two themes', () => {
  assert.equal(nextTheme('light'), 'dark')
  assert.equal(nextTheme('dark'), 'light')
})

test('first visit follows the device theme', () => {
  assert.equal(getInitialTheme({ storage: memoryStorage(), matchMedia: device(true) }), 'dark')
  assert.equal(getInitialTheme({ storage: memoryStorage(), matchMedia: device(false) }), 'light')
})

test('the saved choice wins over the device theme', () => {
  const dark = memoryStorage({ [THEME_KEY]: 'dark' })
  const light = memoryStorage({ [THEME_KEY]: 'light' })
  assert.equal(getInitialTheme({ storage: dark, matchMedia: device(false) }), 'dark')
  assert.equal(getInitialTheme({ storage: light, matchMedia: device(true) }), 'light')
})

test('a saved theme is restored after saving', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('dark', storage), true)
  assert.equal(readTheme(storage), 'dark')
  assert.equal(getInitialTheme({ storage, matchMedia: device(false) }), 'dark')
})

test('invalid saved data falls back to the device theme', () => {
  const storage = memoryStorage({ [THEME_KEY]: 'purple' })
  assert.equal(readTheme(storage), null)
  assert.equal(getInitialTheme({ storage, matchMedia: device(true) }), 'dark')
})

test('invalid themes are not saved', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme('purple', storage), false)
  assert.deepEqual(storage.data, {})
})

test('blocked or missing storage does not throw', () => {
  assert.equal(readTheme(blockedStorage()), null)
  assert.equal(saveTheme('dark', blockedStorage()), false)
  assert.equal(readTheme(undefined), null)
  assert.equal(getInitialTheme({ storage: blockedStorage(), matchMedia: device(true) }), 'dark')
})

test('a missing or throwing matchMedia means light', () => {
  assert.equal(systemTheme(undefined), 'light')
  assert.equal(systemTheme(() => { throw new Error('nope') }), 'light')
  assert.equal(getInitialTheme(), 'light')
})

test('applyTheme sets data-theme on the root element', () => {
  const root = { dataset: {} }
  assert.equal(applyTheme('dark', root), true)
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(applyTheme('purple', root), false)
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(applyTheme('dark', null), false)
})
