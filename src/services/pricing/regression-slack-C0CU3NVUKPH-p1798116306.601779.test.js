import test from 'node:test'
import assert from 'node:assert/strict'
import { lineItems, subtotal, shipping, total, freeShippingProgress, SHIPPING_FLAT } from './index.js'
import { setQty } from '../cart/index.js'

// Product prices: 5=12.50, 6=14.00, 7=9.99
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))

test('line total is unit price x quantity (cents-safe)', () => {
  const [line] = lineItems(cartOf([7, 3]))
  assert.equal(Math.round(line.total * 100), 2997) // 3 x 9.99
})

test('changing a quantity updates the line total', () => {
  const before = cartOf([5, 1])
  const after = setQty(before, 5, 4)
  assert.equal(lineItems(before)[0].total, 12.5)
  assert.equal(lineItems(after)[0].total, 50)
  const down = setQty(after, 5, 2)
  assert.equal(lineItems(down)[0].total, 25)
})

test('subtotal sums price x quantity over all lines', () => {
  const cart = cartOf([6, 2], [5, 3]) // 28.00 + 37.50
  assert.equal(Math.round(subtotal(cart) * 100), 6550)
})

test('cart total (subtotal + shipping) and free-shipping progress follow the quantity', () => {
  const small = cartOf([6, 1]) // 14.00
  const big = setQty(small, 6, 6) // 84.00 -> free shipping
  assert.equal(Math.round(total(small) * 100), Math.round((14 + SHIPPING_FLAT) * 100))
  assert.equal(subtotal(big), 84)
  assert.equal(freeShippingProgress(big).unlocked, true)
  assert.equal(shipping(big), 0)
  assert.equal(total(big), 84)
})
