import test from 'node:test'
import assert from 'node:assert/strict'
import { THEME_KEY, resolveTheme, otherTheme, readSavedTheme, saveTheme } from './theme.js'

test('a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme('dark', false), 'dark')
  assert.equal(resolveTheme('light', true), 'light')
})

test('with no saved choice the device setting decides', () => {
  assert.equal(resolveTheme(null, true), 'dark')
  assert.equal(resolveTheme(undefined, false), 'light')
})

test('an invalid saved value falls back to the device setting', () => {
  assert.equal(resolveTheme('purple', true), 'dark')
  assert.equal(resolveTheme('', false), 'light')
})

test('otherTheme flips between light and dark', () => {
  assert.equal(otherTheme('light'), 'dark')
  assert.equal(otherTheme('dark'), 'light')
})

test('storage that throws does not break reading or saving', () => {
  const blocked = {
    getItem() { throw new Error('blocked') },
    setItem() { throw new Error('blocked') },
  }
  assert.equal(readSavedTheme(blocked), null)
  assert.doesNotThrow(() => saveTheme('dark', blocked))
})

test('saveTheme and readSavedTheme round-trip through storage', () => {
  const data = {}
  const storage = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v } }
  saveTheme('dark', storage)
  assert.equal(data[THEME_KEY], 'dark')
  assert.equal(readSavedTheme(storage), 'dark')
})
