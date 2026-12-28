import test from 'node:test'
import assert from 'node:assert/strict'
import { loadChannukahMode, saveChannukahMode, THEME_KEY } from './theme.js'

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

const blocked = () => {
  throw new Error('SecurityError')
}

test('Channukah mode is off on a first visit', () => {
  const storage = memoryStorage()
  assert.equal(loadChannukahMode(() => storage), false)
})

test('the last choice is remembered', () => {
  const storage = memoryStorage()
  saveChannukahMode(true, () => storage)
  assert.equal(loadChannukahMode(() => storage), true)
  saveChannukahMode(false, () => storage)
  assert.equal(loadChannukahMode(() => storage), false)
})

test('an unknown stored value means off', () => {
  for (const value of ['', 'true', 'dark', 'Channukah']) {
    const storage = memoryStorage({ [THEME_KEY]: value })
    assert.equal(loadChannukahMode(() => storage), false, value)
  }
})

test('missing or throwing storage means off, without an error', () => {
  const throwingMethods = { getItem: blocked, setItem: blocked, removeItem: blocked }
  for (const getStorage of [() => undefined, () => null, blocked, () => throwingMethods]) {
    assert.equal(loadChannukahMode(getStorage), false)
    assert.doesNotThrow(() => saveChannukahMode(true, getStorage))
    assert.doesNotThrow(() => saveChannukahMode(false, getStorage))
  }
})

test('without browser storage the defaults are safe', () => {
  assert.equal(loadChannukahMode(), false)
  assert.doesNotThrow(() => saveChannukahMode(true))
})
