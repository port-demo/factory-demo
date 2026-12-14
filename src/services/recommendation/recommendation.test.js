import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'

// Catalog: 2 Drinkware, 3 Audio, 4 Home, 5 Stationery, 6 Drinkware, 7 Apparel, 11 Audio,
// 12 Apparel, 13 Home, 15 Stationery, 16 Home.

test('never returns a product already in the cart', () => {
  const cart = [{ productId: 6, qty: 1 }]
  assert.ok(!recommend(cart, [2]).includes(6))
})

test('a category from past purchases ranks above a cart-only category', () => {
  // Cart has Stationery (5); history has Audio (3). Audio outranks the other Stationery item.
  assert.deepEqual(recommend([{ productId: 5, qty: 1 }], [3]), [3, 11, 15])
})

test('a category in both history and cart ranks first', () => {
  const ids = recommend([{ productId: 6, qty: 1 }], [2, 3])
  assert.equal(ids[0], 2)
})

test('ties keep catalog order and the list is capped', () => {
  const ids = recommend([{ productId: 4, qty: 1 }], [])
  assert.deepEqual(ids, [13, 16])
  const many = recommend([], [3, 4, 7])
  assert.equal(many.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(many, [3, 4, 7])
})

test('an empty cart with no history recommends nothing', () => {
  assert.deepEqual(recommend([], []), [])
})

test('nothing shares a category: no fallback', () => {
  // Yoga Mat (8) is the only Fitness product and it is in the cart.
  assert.deepEqual(recommend([{ productId: 8, qty: 1 }], []), [])
})

test('unknown product ids in the cart or history are ignored', () => {
  assert.deepEqual(recommend([{ productId: 999, qty: 1 }], [998]), [])
})

test('malformed input throws', () => {
  assert.throws(() => recommend(null, []))
  assert.throws(() => recommend([], null))
})
