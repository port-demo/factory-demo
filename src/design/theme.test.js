import test from 'node:test'
import assert from 'node:assert/strict'
import { THEME_KEY, LIGHT, DARK, readTheme, saveTheme, otherTheme, applyTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v) } }
}
const brokenStorage = () => ({
  getItem: () => { throw new Error('blocked') },
  setItem: () => { throw new Error('blocked') },
})

test('first visit with nothing saved is light', () => {
  assert.equal(readTheme(memoryStorage()), LIGHT)
})

test('a saved dark choice is read back', () => {
  assert.equal(readTheme(memoryStorage({ [THEME_KEY]: DARK })), DARK)
})

test('an unknown saved value falls back to light', () => {
  assert.equal(readTheme(memoryStorage({ [THEME_KEY]: 'purple' })), LIGHT)
})

test('unavailable or throwing storage falls back to light', () => {
  assert.equal(readTheme(null), LIGHT)
  assert.equal(readTheme(brokenStorage()), LIGHT)
})

test('saveTheme persists the choice and reports failure instead of throwing', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme(storage, DARK), true)
  assert.equal(readTheme(storage), DARK)
  assert.equal(saveTheme(brokenStorage(), DARK), false)
  assert.equal(saveTheme(null, DARK), false)
})

test('otherTheme flips between light and dark', () => {
  assert.equal(otherTheme(LIGHT), DARK)
  assert.equal(otherTheme(DARK), LIGHT)
})

test('applyTheme sets data-theme on the root element', () => {
  const root = { dataset: {} }
  applyTheme(root, DARK)
  assert.equal(root.dataset.theme, DARK)
})
