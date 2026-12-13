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
  MAX_RECOMMENDATIONS,
  SHIPPING_FLAT,
  FREE_SHIPPING_THRESHOLD,
} from './cart.js'
import { products } from './data/products.js'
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

const ids = (list) => list.map((p) => p.id)
const byId = (id) => products.find((p) => p.id === id)

test('recommendations never include items already in the cart', () => {
  const cart = cartOf([6, 1], [5, 2])
  const recs = ids(recommendations(cart))
  assert.equal(recs.includes(6), false)
  assert.equal(recs.includes(5), false)
})

test('recommendations favour categories present in the cart, then ties by id', () => {
  const recs = recommendations(cartOf([6, 1])) // kitchen: 2 (bottle) first, then featured
  assert.equal(recs[0].id, 2)
  assert.equal(recs[0].category, byId(6).category)
})

test('recommendations rank by quantity-weighted category', () => {
  // tech x3 outweighs kitchen x1
  const recs = recommendations(cartOf([3, 3], [6, 1]))
  assert.equal(recs[0].category, 'tech')
  assert.equal(recs[0].id, 9)
})

test('recommendations respect the limit and default to MAX_RECOMMENDATIONS', () => {
  const cart = cartOf([3, 1])
  assert.equal(recommendations(cart).length, MAX_RECOMMENDATIONS)
  assert.equal(recommendations(cart, 2).length, 2)
})

test('recommendations fill with featured products when matches run short', () => {
  const recs = recommendations(cartOf([6, 1])) // only 1 other kitchen product
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(ids(recs).slice(1).every((id) => byId(id).featured), true)
  assert.equal(new Set(ids(recs)).size, recs.length)
})

test('empty cart recommends featured products only', () => {
  const recs = recommendations([])
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  assert.equal(recs.every((p) => p.featured), true)
})

test('recommendations are empty when nothing qualifies', () => {
  const all = products.map((p) => ({ productId: p.id, qty: 1 }))
  assert.deepEqual(recommendations(all), [])
})

test('adding a recommended product removes it from the recommendations', () => {
  const cart = cartOf([6, 1])
  const first = recommendations(cart)[0]
  assert.equal(ids(recommendations(addToCart(cart, first.id))).includes(first.id), false)
})
