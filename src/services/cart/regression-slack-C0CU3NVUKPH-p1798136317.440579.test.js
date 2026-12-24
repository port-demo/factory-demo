import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart } from './index.js'

// Pin Math.random to a value that makes the buggy code pick 5, so the result is deterministic.
function withRandom(value, fn) {
  const original = Math.random
  Math.random = () => value
  try {
    return fn()
  } finally {
    Math.random = original
  }
}

test('addToCart puts exactly 1 of a new product in the cart', () => {
  const cart = withRandom(0.99, () => addToCart([], 2))
  assert.deepEqual(cart, [{ productId: 2, qty: 1 }])
})

test('addToCart adds exactly 1 to a product already in the cart', () => {
  const cart = withRandom(0.99, () => addToCart(loadCart(), 6))
  assert.equal(cart.find((l) => l.productId === 6).qty, 2)
})

test('addToCart quantity does not depend on Math.random', () => {
  const quantities = new Set()
  for (const r of [0, 0.25, 0.5, 0.75, 0.99]) {
    const cart = withRandom(r, () => addToCart([], 2))
    quantities.add(cart[0].qty)
  }
  assert.deepEqual([...quantities], [1])
})
