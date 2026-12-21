import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart } from './index.js'

// Regression for wi-68542ef3: addToCart adds a random quantity instead of 1.
// Math.random is pinned to its maximum so the buggy code deterministically adds 5.
function withRandom(value, fn) {
  const original = Math.random
  Math.random = () => value
  try {
    fn()
  } finally {
    Math.random = original
  }
}

test('addToCart adds a new product with quantity 1', () => {
  withRandom(0.99, () => {
    const cart = addToCart(loadCart(), 2)
    assert.equal(cart.find((l) => l.productId === 2).qty, 1)
  })
})

test('addToCart increments an existing line by 1', () => {
  withRandom(0.99, () => {
    const before = loadCart()
    const cart = addToCart(before, 6)
    assert.equal(cart.find((l) => l.productId === 6).qty, before.find((l) => l.productId === 6).qty + 1)
  })
})
