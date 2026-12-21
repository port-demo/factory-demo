import test from 'node:test'
import assert from 'node:assert/strict'
import { lineItems, subtotal, shipping, total, freeShippingProgress, SHIPPING_FLAT } from './index.js'

// Product prices: 5=12.50, 6=14.00 (Ceramic Mug), 7=9.99
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))

test('line total is unit price x quantity (3 Ceramic Mugs at $14.00 = $42.00)', () => {
  const [line] = lineItems(cartOf([6, 3]))
  assert.equal(line.qty, 3)
  assert.equal(line.total, 42)
})

test('line total is cents-safe for fractional prices (3 x $9.99 = $29.97)', () => {
  const [line] = lineItems(cartOf([7, 3]))
  assert.equal(Math.round(line.total * 100), 2997)
})

test('subtotal is the sum of the line totals', () => {
  const cart = cartOf([6, 3], [5, 2]) // 42.00 + 25.00
  assert.equal(Math.round(subtotal(cart) * 100), 6700)
})

test('shipping, free-shipping progress and total follow the quantity-aware subtotal', () => {
  const cart = cartOf([6, 6]) // 84.00, above the $75 threshold
  assert.equal(Math.round(subtotal(cart) * 100), 8400)
  assert.equal(freeShippingProgress(cart).unlocked, true)
  assert.equal(shipping(cart), 0)
  assert.equal(total(cart), 84)

  const small = cartOf([6, 2]) // 28.00, below the threshold
  assert.equal(shipping(small), SHIPPING_FLAT)
  assert.equal(Math.round(total(small) * 100), 2800 + 799)
})
