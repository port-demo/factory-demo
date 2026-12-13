import test from 'node:test'
import assert from 'node:assert/strict'
import {
  subtotal,
  shipping,
  total,
  addToCart,
  setQty,
  freeShippingProgress,
  recommendations,
  RECOMMENDATION_LIMIT,
  SHIPPING_FLAT,
  FREE_SHIPPING_THRESHOLD,
} from './cart.js'
import { initialCart } from './data/user.js'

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

test('addToCart increments existing and appends new', () => {
  assert.equal(addToCart(initialCart, 6).find((l) => l.productId === 6).qty, 2)
  assert.equal(addToCart(initialCart, 1).length, 3)
})

test('setQty removes line at zero', () => {
  assert.equal(setQty(initialCart, 6, 0).some((l) => l.productId === 6), false)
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

test('recommendations: starting cart gets up to the limit, none in the cart, no duplicates', () => {
  const recs = recommendations(initialCart)
  const ids = recs.map((p) => p.id)
  assert.ok(recs.length > 0 && recs.length <= RECOMMENDATION_LIMIT)
  assert.equal(new Set(ids).size, ids.length)
  for (const l of initialCart) assert.equal(ids.includes(l.productId), false)
})

test('recommendations: empty cart shows only featured products', () => {
  const recs = recommendations([])
  assert.equal(recs.length, RECOMMENDATION_LIMIT)
  assert.ok(recs.every((p) => p.featured))
})

test('recommendations: same-category items come first and in-cart items are excluded', () => {
  const recs = recommendations(cartOf([5, 1]))
  assert.deepEqual(recs.slice(0, 3).map((p) => p.id), [4, 9, 14])
  assert.equal(recs.some((p) => p.id === 5), false)
})

test('recommendations: respects a custom limit', () => {
  assert.equal(recommendations([], 2).length, 2)
  assert.equal(recommendations(cartOf([5, 1]), 1).length, 1)
})

test('recommendations: fills remaining slots with featured products not in the cart', () => {
  // Few same-category matches (Yoga Mat, fitness), so the rest comes from complementary/featured.
  const recs = recommendations(cartOf([7, 1]))
  assert.equal(recs.length, RECOMMENDATION_LIMIT)
  assert.equal(recs.some((p) => p.id === 7), false)
})

test('recommendations: adding a recommended product removes it from the list', () => {
  const first = recommendations(initialCart)[0]
  const next = recommendations(addToCart(initialCart, first.id))
  assert.equal(next.some((p) => p.id === first.id), false)
})
