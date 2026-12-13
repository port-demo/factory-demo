import test from 'node:test'
import assert from 'node:assert/strict'
import {
  subtotal,
  shipping,
  total,
  addToCart,
  setQty,
  freeShippingProgress,
  SHIPPING_FLAT,
  FREE_SHIPPING_THRESHOLD,
  RECOMMENDATION_LIMIT,
  recommend,
} from './cart.js'
import { initialCart } from './data/user.js'
import { products } from './data/products.js'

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
const byPopularity = [...products].sort((a, b) => a.popularity - b.popularity)

test('recommend: empty cart returns the most popular products', () => {
  const recs = recommend([])
  assert.equal(recs.length, RECOMMENDATION_LIMIT)
  assert.deepEqual(ids(recs), ids(byPopularity.slice(0, RECOMMENDATION_LIMIT)))
})

test('recommend: starting cart gets a full list that excludes cart items', () => {
  const recs = recommend(initialCart)
  const inCart = initialCart.map((l) => l.productId)
  assert.equal(recs.length, RECOMMENDATION_LIMIT)
  assert.equal(recs.some((p) => inCart.includes(p.id)), false)
  assert.equal(new Set(ids(recs)).size, recs.length)
})

test('recommend: ranks by shared tags, then popularity, then id', () => {
  const catalog = [
    { id: 1, tags: ['a'], popularity: 9 },
    { id: 2, tags: ['a', 'b'], popularity: 9 },
    { id: 3, tags: ['b'], popularity: 2 },
    { id: 4, tags: ['b'], popularity: 2 },
    { id: 5, tags: ['a', 'b'], popularity: 5 },
    { id: 6, tags: ['z'], popularity: 1 },
  ]
  const recs = recommend(cartOf([1, 1], [3, 1]), catalog, catalog.length)
  // cart tags {a, b}: 2 and 5 share two (popularity 5 before 9); 4 shares one; 6 shares none
  assert.deepEqual(ids(recs), [5, 2, 4, 6])
})

test('recommend: tie on score and popularity breaks by id', () => {
  const catalog = [
    { id: 8, tags: ['a'], popularity: 1 },
    { id: 7, tags: ['a'], popularity: 1 },
    { id: 9, tags: ['a'], popularity: 1 },
  ]
  assert.deepEqual(ids(recommend([], catalog, catalog.length)), [7, 8, 9])
})

test('recommend: tops up with popular items when few products share a tag', () => {
  const catalog = [
    { id: 1, tags: ['a'], popularity: 5 },
    { id: 2, tags: ['a'], popularity: 4 },
    { id: 3, tags: ['x'], popularity: 3 },
    { id: 4, tags: ['y'], popularity: 1 },
    { id: 5, tags: ['z'], popularity: 2 },
  ]
  const recs = recommend(cartOf([1, 1]), catalog, RECOMMENDATION_LIMIT)
  assert.deepEqual(ids(recs), [2, 4, 5]) // one tag match, then the most popular others
})

test('recommend: adding a recommended item removes it and the next best takes its place', () => {
  const before = recommend(initialCart)
  const after = recommend(addToCart(initialCart, before[0].id))
  assert.equal(after.some((p) => p.id === before[0].id), false)
  assert.equal(after.length, RECOMMENDATION_LIMIT)
})

test('recommend: same cart gives the same order and does not mutate the catalog', () => {
  const snapshot = ids(products)
  assert.deepEqual(ids(recommend(initialCart)), ids(recommend(initialCart)))
  assert.deepEqual(ids(products), snapshot)
})
