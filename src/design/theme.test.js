import test from 'node:test'
import assert from 'node:assert/strict'
import {
  THEME_KEY,
  resolveTheme,
  otherTheme,
  readSavedTheme,
  saveTheme,
  devicePrefersDark,
  applyTheme,
  initialTheme,
  setTheme,
} from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v) }, data }
}
const blockedStorage = () => ({
  getItem: () => { throw new Error('blocked') },
  setItem: () => { throw new Error('blocked') },
})
const fakeWindow = ({ storage, dark = false, storageThrows = false } = {}) => {
  const attrs = {}
  const win = {
    matchMedia: (q) => ({ matches: q.includes('dark') && dark }),
    document: { documentElement: { setAttribute: (k, v) => { attrs[k] = v } } },
    attrs,
  }
  Object.defineProperty(win, 'localStorage', {
    get() {
      if (storageThrows) throw new Error('blocked')
      return storage
    },
  })
  return win
}

test('a saved theme wins over the device setting', () => {
  assert.equal(resolveTheme('light', true), 'light')
  assert.equal(resolveTheme('dark', false), 'dark')
})

test('with nothing saved the device setting decides', () => {
  assert.equal(resolveTheme(null, true), 'dark')
  assert.equal(resolveTheme(null, false), 'light')
})

test('an invalid saved value falls back to the device setting', () => {
  assert.equal(resolveTheme('purple', true), 'dark')
  assert.equal(resolveTheme('', false), 'light')
  assert.equal(resolveTheme(undefined, true), 'dark')
  assert.equal(resolveTheme({}, false), 'light')
})

test('otherTheme flips the theme', () => {
  assert.equal(otherTheme('light'), 'dark')
  assert.equal(otherTheme('dark'), 'light')
})

test('saving and reading round-trips through storage', () => {
  const s = memoryStorage()
  assert.equal(saveTheme(s, 'dark'), true)
  assert.equal(s.data[THEME_KEY], 'dark')
  assert.equal(readSavedTheme(s), 'dark')
})

test('blocked storage does not throw', () => {
  assert.equal(readSavedTheme(blockedStorage()), null)
  assert.equal(saveTheme(blockedStorage(), 'dark'), false)
})

test('devicePrefersDark reads the media query and tolerates a missing one', () => {
  assert.equal(devicePrefersDark({ matchMedia: () => ({ matches: true }) }), true)
  assert.equal(devicePrefersDark({ matchMedia: () => ({ matches: false }) }), false)
  assert.equal(devicePrefersDark({}), false)
})

test('applyTheme sets the data-theme attribute', () => {
  const attrs = {}
  applyTheme({ setAttribute: (k, v) => { attrs[k] = v } }, 'dark')
  assert.deepEqual(attrs, { 'data-theme': 'dark' })
})

test('initialTheme: saved choice, device setting, invalid value, blocked storage', () => {
  assert.equal(initialTheme(fakeWindow({ storage: memoryStorage({ [THEME_KEY]: 'light' }), dark: true })), 'light')
  assert.equal(initialTheme(fakeWindow({ storage: memoryStorage(), dark: true })), 'dark')
  assert.equal(initialTheme(fakeWindow({ storage: memoryStorage({ [THEME_KEY]: 'nope' }), dark: false })), 'light')
  assert.equal(initialTheme(fakeWindow({ storageThrows: true, dark: true })), 'dark')
  assert.equal(initialTheme(fakeWindow({ storage: blockedStorage(), dark: false })), 'light')
})

test('setTheme applies and saves, and still applies when storage is blocked', () => {
  const s = memoryStorage()
  const win = fakeWindow({ storage: s })
  setTheme('dark', win)
  assert.equal(win.attrs['data-theme'], 'dark')
  assert.equal(s.data[THEME_KEY], 'dark')

  const blocked = fakeWindow({ storageThrows: true })
  setTheme('light', blocked)
  assert.equal(blocked.attrs['data-theme'], 'light')
})
