import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, itemCount } from './index.js'

test('itemCount returns the total quantity of three of the same product', () => {
  const cart = [{ productId: 6, qty: 3 }]
  assert.equal(itemCount(cart), 3)
})

test('itemCount sums the quantities over all lines of the seed cart', () => {
  // seed cart: 1 mug + 2 notebooks
  assert.equal(itemCount(loadCart()), 3)
})
