import test from 'node:test'
import assert from 'node:assert/strict'
import { THEME_KEY, resolveTheme, otherTheme, toggleCaption, readStoredTheme, saveTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v }, data }
}
const blockedStorage = {
  getItem() { throw new Error('blocked') },
  setItem() { throw new Error('blocked') },
}

test('caption names the mode the toggle switches to', () => {
  assert.equal(toggleCaption('dark'), 'Light')
  assert.equal(toggleCaption('light'), 'Dark')
})

test('otherTheme flips between the two modes', () => {
  assert.equal(otherTheme('light'), 'dark')
  assert.equal(otherTheme('dark'), 'light')
})

test('with nothing saved, the device setting decides', () => {
  assert.equal(resolveTheme(null, true), 'dark')
  assert.equal(resolveTheme(null, false), 'light')
})

test('a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme('light', true), 'light')
  assert.equal(resolveTheme('dark', false), 'dark')
})

test('an unknown saved value is ignored', () => {
  assert.equal(resolveTheme('purple', true), 'dark')
  assert.equal(readStoredTheme(memoryStorage({ [THEME_KEY]: 'purple' })), null)
})

test('the choice round-trips through storage', () => {
  const s = memoryStorage()
  assert.equal(readStoredTheme(s), null)
  assert.equal(saveTheme(s, 'dark'), true)
  assert.equal(readStoredTheme(s), 'dark')
})

test('blocked storage does not throw', () => {
  assert.equal(readStoredTheme(blockedStorage), null)
  assert.equal(saveTheme(blockedStorage, 'dark'), false)
})
