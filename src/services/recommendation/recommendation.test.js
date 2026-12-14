import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)
const NEW_USER = 'u_new'

test('returns at most 4 products', () => {
  assert.equal(recommend('u_1', []).length, MAX_RECOMMENDATIONS)
  assert.equal(recommend('u_1', [], 2).length, 2)
})

test('never returns a product that is in the cart', () => {
  const cart = [{ productId: 11, qty: 1 }, { productId: 6, qty: 2 }, { productId: 3, qty: 1 }]
  for (const user of ['u_1', NEW_USER]) {
    const result = ids(recommend(user, cart))
    for (const l of cart) assert.ok(!result.includes(l.productId))
  }
})

test('a user with no orders and an empty cart gets bestsellers, ties by lowest id', () => {
  // Order counts: 11 -> 3, 6 -> 3, 3 -> 2; then unordered products by id (6 and 11 tie: 6 first).
  assert.deepEqual(ids(recommend(NEW_USER, [])), [6, 11, 3, 2])
})

test('a user with past orders gets products from the categories they ordered', () => {
  // u_1 ordered Audio, Drinkware and Stationery; the cart is empty.
  const result = recommend('u_1', [])
  assert.deepEqual(ids(result), [6, 11, 3, 2])
  assert.ok(result.every((p) => ['Audio', 'Drinkware', 'Stationery'].includes(p.category)))
})

test('cart categories outrank ordered categories', () => {
  // Home is only in the cart (weight 2); Audio was only ordered (weight 1).
  const result = recommend('u_1', [{ productId: 4, qty: 1 }])
  assert.deepEqual(ids(result), [13, 16, 6, 11])
  assert.deepEqual(ids(result).slice(0, 2).map((id) => getProduct(id).category), ['Home', 'Home'])
})

test('fewer than 4 matches are filled with bestsellers', () => {
  // A user with no orders and one cart item: Fitness has a single product, which is in the cart.
  const result = ids(recommend(NEW_USER, [{ productId: 8, qty: 1 }]))
  assert.equal(result.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(result, [6, 11, 3, 2])
})

test('the list changes when the cart changes', () => {
  const before = ids(recommend('u_1', []))
  const after = ids(recommend('u_1', [{ productId: 6, qty: 1 }]))
  assert.notDeepEqual(before, after)
  assert.ok(!after.includes(6))
})

test('unknown cart products are ignored', () => {
  assert.equal(recommend('u_1', [{ productId: 999, qty: 1 }]).length, MAX_RECOMMENDATIONS)
})
