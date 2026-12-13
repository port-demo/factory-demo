import test from 'node:test'
import assert from 'node:assert/strict'
import {
  subtotal,
  shipping,
  total,
  addToCart,
  setQty,
  freeShippingProgress,
  relatedProducts,
  RELATED_COUNT,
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

test('relatedProducts returns exactly RELATED_COUNT products', () => {
  assert.equal(relatedProducts(initialCart).length, RELATED_COUNT)
  assert.equal(relatedProducts([]).length, RELATED_COUNT)
})

test('relatedProducts excludes items in the cart and has no duplicates', () => {
  const cart = cartOf([6, 1], [5, 2])
  const ids = relatedProducts(cart).map((p) => p.id)
  assert.equal(ids.includes(6) || ids.includes(5), false)
  assert.equal(new Set(ids).size, ids.length)
})

test('relatedProducts prefers categories of cart items, ties by id', () => {
  // 6=Ceramic Mug (kitchen) -> kitchen 2 first, then other products by id
  assert.deepEqual(relatedProducts(cartOf([6, 1])).map((p) => p.id), [2, 1, 3, 4])
  // 5=Notebook (stationery): 15 first
  assert.equal(relatedProducts(cartOf([5, 1]))[0].id, 15)
})

test('relatedProducts weights categories by quantity and updates with the cart', () => {
  const electronics = cartOf([3, 2], [6, 1])
  assert.deepEqual(relatedProducts(electronics).slice(0, 3).map((p) => p.id), [9, 11, 14])
  const kitchenHeavy = cartOf([3, 1], [6, 3])
  assert.equal(relatedProducts(kitchenHeavy)[0].id, 2)
})
