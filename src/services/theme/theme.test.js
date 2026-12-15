import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { THEME_KEY, resolveTheme, nextTheme, saveTheme, applyTheme } from './index.js'

const store = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v), data }
}
const media = (dark) => () => ({ matches: dark })
const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }

test('with no saved choice the theme follows the device setting', () => {
  assert.equal(resolveTheme(store(), media(true)), 'dark')
  assert.equal(resolveTheme(store(), media(false)), 'light')
})

test('a saved choice wins over the device setting', () => {
  assert.equal(resolveTheme(store({ [THEME_KEY]: 'light' }), media(true)), 'light')
  assert.equal(resolveTheme(store({ [THEME_KEY]: 'dark' }), media(false)), 'dark')
})

test('an unknown saved value is ignored', () => {
  assert.equal(resolveTheme(store({ [THEME_KEY]: 'blue' }), media(true)), 'dark')
})

test('blocked storage and missing matchMedia fall back safely', () => {
  assert.equal(resolveTheme(blocked, media(true)), 'dark')
  assert.equal(resolveTheme(null, undefined), 'light')
})

test('nextTheme flips between light and dark', () => {
  assert.equal(nextTheme('light'), 'dark')
  assert.equal(nextTheme('dark'), 'light')
})

test('saveTheme stores the choice and reports failure instead of throwing', () => {
  const s = store()
  assert.equal(saveTheme(s, 'dark'), true)
  assert.equal(s.data[THEME_KEY], 'dark')
  assert.equal(saveTheme(blocked, 'dark'), false)
  assert.equal(saveTheme(s, 'blue'), false)
})

test('applyTheme sets the data-theme attribute on the root', () => {
  const attrs = {}
  applyTheme({ setAttribute: (k, v) => (attrs[k] = v) }, 'dark')
  assert.deepEqual(attrs, { 'data-theme': 'dark' })
})

test('the inline script in index.html uses the same storage key', () => {
  const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8')
  assert.ok(html.includes(`'${THEME_KEY}'`))
})
