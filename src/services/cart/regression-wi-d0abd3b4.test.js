import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart } from './index.js'

// addToCart picks a random quantity, so repeat the check enough times that the bug cannot pass by luck.
const RUNS = 200

test('addToCart adds a new product as a line with qty exactly 1', () => {
  for (let i = 0; i < RUNS; i++) {
    const cart = addToCart(loadCart(), 2) // Steel Water Bottle, not in the seed cart
    assert.deepEqual(cart.find((l) => l.productId === 2), { productId: 2, qty: 1 })
  }
})

test('addToCart adds exactly 1 to the qty of a product already in the cart', () => {
  for (let i = 0; i < RUNS; i++) {
    const cart = addToCart(loadCart(), 5) // Notebook 3-Pack, seed qty 2
    assert.equal(cart.find((l) => l.productId === 5).qty, 3)
  }
})
