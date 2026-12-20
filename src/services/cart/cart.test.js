import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, saveCart, subscribeCart, addToCart, setQty, itemCount } from './index.js'

test('the signed-in user starts with a mug and two notebooks', () => {
  assert.deepEqual(loadCart(), [
    { productId: 6, qty: 1 },
    { productId: 5, qty: 2 },
  ])
  assert.equal(itemCount(loadCart()), 3)
})

test('loadCart returns a copy, so callers cannot change the stored cart', () => {
  loadCart()[0].qty = 99
  assert.equal(loadCart()[0].qty, 1)
})

test('addToCart increments existing and appends new', () => {
  const cart = loadCart()
  assert.equal(addToCart(cart, 6).find((l) => l.productId === 6).qty, 2)
  assert.equal(addToCart(cart, 1).length, 3)
})

test('addToCart ignores an unknown product', () => {
  const cart = loadCart()
  assert.equal(addToCart(cart, 999), cart)
})

test('setQty removes the line at zero and updates otherwise', () => {
  const cart = loadCart()
  assert.equal(setQty(cart, 6, 0).some((l) => l.productId === 6), false)
  assert.equal(setQty(cart, 5, 4).find((l) => l.productId === 5).qty, 4)
})

// Stand-ins for the browser's localStorage and window events.
function withBrowser(fn) {
  const data = new Map()
  const listeners = new Set()
  const storage = {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  }
  const saved = Object.getOwnPropertyDescriptors({
    localStorage: globalThis.localStorage,
    addEventListener: globalThis.addEventListener,
    removeEventListener: globalThis.removeEventListener,
  })
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
  set('localStorage', storage)
  set('addEventListener', (type, fn2) => type === 'storage' && listeners.add(fn2))
  set('removeEventListener', (type, fn2) => listeners.delete(fn2))
  const fire = (key) => listeners.forEach((l) => l({ key }))
  try {
    return fn({ data, listeners, fire })
  } finally {
    for (const [name, d] of Object.entries(saved)) {
      if (d.value === undefined) delete globalThis[name]
      else set(name, d.value)
    }
  }
}

test('a saved cart is what loadCart returns next, in any tab', () => {
  withBrowser(() => {
    saveCart(addToCart(loadCart(), 1))
    assert.equal(itemCount(loadCart()), 4)
    assert.equal(loadCart().find((l) => l.productId === 1).qty, 1)
  })
})

test('loadCart ignores a corrupt or invalid stored cart', () => {
  withBrowser(({ data }) => {
    const key = [...(saveCart([]), data.keys())][0]
    data.set(key, 'not json')
    assert.deepEqual(loadCart(), [{ productId: 6, qty: 1 }, { productId: 5, qty: 2 }])
    data.set(key, JSON.stringify([{ productId: 6, qty: 2 }, { productId: 999, qty: 1 }, { productId: 5, qty: 0 }, null]))
    assert.deepEqual(loadCart(), [{ productId: 6, qty: 2 }])
  })
})

test('subscribeCart reports a change made in another tab, with the saved cart', () => {
  withBrowser(({ data, fire }) => {
    const seen = []
    subscribeCart((cart) => seen.push(cart))
    saveCart([])
    const key = [...data.keys()][0]
    saveCart(setQty(addToCart([], 1), 1, 3)) // "the other tab" saves
    fire(key)
    assert.deepEqual(seen, [[{ productId: 1, qty: 3 }]])
    saveCart([])
    fire(key)
    assert.deepEqual(seen[1], [])
  })
})

test('subscribeCart ignores other keys and stops after unsubscribe', () => {
  withBrowser(({ data, fire, listeners }) => {
    const seen = []
    const stop = subscribeCart((cart) => seen.push(cart))
    saveCart([])
    fire('something-else')
    assert.equal(seen.length, 0)
    fire(null) // storage cleared
    assert.equal(seen.length, 1)
    stop()
    assert.equal(listeners.size, 0)
    fire([...data.keys()][0])
    assert.equal(seen.length, 1)
  })
})

test('without storage the cart still loads, saves and subscribes without errors', () => {
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('blocked') }, configurable: true })
  try {
    assert.equal(itemCount(loadCart()), 3)
    saveCart([])
    subscribeCart(() => {})()
  } finally {
    if (desc) Object.defineProperty(globalThis, 'localStorage', desc)
    else delete globalThis.localStorage
  }
})
