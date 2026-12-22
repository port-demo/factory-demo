import test from 'node:test'
import assert from 'node:assert/strict'
import { lineItems, subtotal, shipping, total, freeShippingProgress, SHIPPING_FLAT } from './index.js'

// Product prices: 5=12.50, 6=14.00, 15=5.00, 14=89.00
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))

test('line total is unit price x qty', () => {
  const [line] = lineItems(cartOf([6, 3]))
  assert.equal(line.total, 42)
})

test('subtotal follows the quantity of each line', () => {
  assert.equal(subtotal(cartOf([6, 2], [5, 2])), 53)
  assert.equal(subtotal(cartOf([6, 1], [5, 2])), 39)
})

test('lowering a quantity lowers subtotal and total', () => {
  const before = cartOf([6, 2], [5, 2])
  const after = cartOf([6, 1], [5, 2])
  assert.equal(total(after), total(before) - 14)
})

test('shipping and free-shipping progress follow the quantities', () => {
  const cart = cartOf([15, 16]) // 80.00 once qty counts
  assert.equal(freeShippingProgress(cart).unlocked, true)
  assert.equal(shipping(cart), 0)
  const fewer = cartOf([15, 2]) // 10.00
  assert.equal(shipping(fewer), SHIPPING_FLAT)
  assert.equal(freeShippingProgress(fewer).remaining, 65)
})
