import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, setQty } from './index.js'

test('setQty removes the line when the quantity drops to 0, so an item can be removed from the cart', () => {
  const cart = loadCart() // Ceramic Mug (6) x1, Notebook 3-Pack (5) x2
  const next = setQty(cart, 6, 0)
  assert.equal(next.some((l) => l.productId === 6), false)
  assert.deepEqual(next, [{ productId: 5, qty: 2 }])
})
