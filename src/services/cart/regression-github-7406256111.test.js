import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart } from './index.js'

// addToCart is random, so each test repeats the add many times: with the bug the
// chance that every repeat happens to add exactly one unit is (1/5)^50.
const REPEATS = 50

test('addToCart adds a new product as a line with qty 1', () => {
  for (let i = 0; i < REPEATS; i++) {
    const cart = addToCart(loadCart(), 4) // Desk Lamp, not in the seed cart
    assert.deepEqual(cart.find((l) => l.productId === 4), { productId: 4, qty: 1 })
  }
})

test('addToCart adds exactly one more unit to a product already in the cart', () => {
  for (let i = 0; i < REPEATS; i++) {
    const before = loadCart()
    const cart = addToCart(before, 5) // Notebook 3-Pack, qty 2 in the seed cart
    assert.equal(cart.find((l) => l.productId === 5).qty, 3)
  }
})
