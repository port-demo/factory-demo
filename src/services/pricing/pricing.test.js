import test from 'node:test'
import assert from 'node:assert/strict'
import { subtotal, shipping, total, freeShippingProgress, buyNowSummary, SHIPPING_FLAT, FREE_SHIPPING_THRESHOLD } from './index.js'
import { loadCart, setQty } from '../cart/index.js'

const initialCart = loadCart()

test('starting cart subtotal', () => {
  assert.equal(subtotal(initialCart), 14.0 + 2 * 12.5)
})

test('shipping is flat when cart has items, zero when empty', () => {
  assert.equal(shipping(initialCart), SHIPPING_FLAT)
  assert.equal(shipping([]), 0)
})

test('total = subtotal + shipping', () => {
  assert.equal(total(initialCart), subtotal(initialCart) + SHIPPING_FLAT)
})

// Product prices: 1=54.00, 5=12.50, 6=14.00, 7=9.99, 9=11.00, 14=89.00, 15=5.00
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))

test('empty cart: shipping 0, nothing earned towards free shipping', () => {
  assert.equal(shipping([]), 0)
  assert.deepEqual(freeShippingProgress([]), { remaining: FREE_SHIPPING_THRESHOLD, percent: 0, unlocked: false })
})

test('below threshold: flat shipping, remaining and percent', () => {
  const cart = cartOf([1, 1], [15, 4]) // 74.00
  assert.equal(shipping(cart), SHIPPING_FLAT)
  const p = freeShippingProgress(cart)
  assert.equal(p.unlocked, false)
  assert.equal(p.remaining, 1)
  assert.equal(p.percent.toFixed(2), '98.67')
})

test('one cent below threshold stays locked (cents-safe)', () => {
  const cart = cartOf([1, 1], [7, 1], [9, 1]) // 74.99
  assert.equal(shipping(cart), SHIPPING_FLAT)
  const p = freeShippingProgress(cart)
  assert.equal(p.unlocked, false)
  assert.equal(p.remaining, 0.01)
})

test('exactly at threshold: unlocked, free shipping, full bar', () => {
  const cart = cartOf([1, 1], [9, 1], [15, 2]) // 75.00
  assert.equal(shipping(cart), 0)
  assert.deepEqual(freeShippingProgress(cart), { remaining: 0, percent: 100, unlocked: true })
})

test('above threshold: free shipping, percent clamped, total equals subtotal', () => {
  const cart = cartOf([14, 1], [9, 1], [15, 4]) // 120.00
  assert.equal(shipping(cart), 0)
  const p = freeShippingProgress(cart)
  assert.equal(p.percent, 100)
  assert.equal(p.remaining, 0)
  assert.equal(p.unlocked, true)
  assert.equal(total(cart), subtotal(cart))
})

test('crossing the threshold by changing quantity flips shipping', () => {
  const cart = cartOf([1, 1], [9, 1], [15, 1]) // 70.00
  assert.equal(shipping(cart), SHIPPING_FLAT)
  assert.equal(shipping(setQty(cart, 15, 2)), 0)
})

test('buy now: a product below the free-shipping threshold pays flat shipping on one unit', () => {
  const s = buyNowSummary(1) // 54.00
  assert.equal(s.product.name, 'Canvas Backpack')
  assert.equal(s.qty, 1)
  assert.equal(s.subtotal, 54)
  assert.equal(s.shipping, SHIPPING_FLAT)
  assert.equal(s.total, 54 + SHIPPING_FLAT)
})

test('buy now: a product above the free-shipping threshold ships free', () => {
  for (const id of [3, 14]) { // 79.99 and 89.00
    const s = buyNowSummary(id)
    assert.equal(s.shipping, 0)
    assert.equal(s.total, s.subtotal)
  }
})

test('buy now ignores the cart contents and does not change the cart', () => {
  const cart = loadCart()
  const before = structuredClone(cart)
  assert.equal(buyNowSummary(5).subtotal, 12.5)
  assert.deepEqual(cart, before)
})

test('buy now: an unknown product returns null', () => {
  assert.equal(buyNowSummary(9999), null)
})
