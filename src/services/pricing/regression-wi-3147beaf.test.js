import test from 'node:test'
import assert from 'node:assert/strict'
import { lineItems, subtotal, total, shipping, SHIPPING_FLAT } from './index.js'

// Product prices: 6=14.00 (Ceramic Mug), 5=12.50, 7=9.99
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))

test('line total is unit price x quantity (3 Ceramic Mugs = 42.00)', () => {
  const [line] = lineItems(cartOf([6, 3]))
  assert.equal(line.total, 42)
})

test('line total is cents-safe for fractional prices (3 x 9.99 = 29.97)', () => {
  const [line] = lineItems(cartOf([7, 3]))
  assert.equal(Math.round(line.total * 100), 2997)
})

test('subtotal is the sum of the quantity-scaled line totals', () => {
  const cart = cartOf([6, 3], [5, 2]) // 42.00 + 25.00
  assert.equal(Math.round(subtotal(cart) * 100), 6700)
})

test('total = subtotal + shipping uses quantity-scaled subtotal', () => {
  const cart = cartOf([6, 3]) // 42.00, below the free shipping threshold
  assert.equal(shipping(cart), SHIPPING_FLAT)
  assert.equal(Math.round(total(cart) * 100), Math.round((42 + SHIPPING_FLAT) * 100))
})
