import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)

test('a cart with one Audio product gets the other Audio products, not itself', () => {
  assert.deepEqual(ids(recommend([{ productId: 3, qty: 1 }])), [11])
  assert.deepEqual(ids(recommend([{ productId: 11, qty: 2 }])), [3])
})

test('a cart spanning two categories draws from both, in catalog order', () => {
  // Drinkware (2, 6) and Audio (3, 11) in the cart; Home has 4, 13, 16 but is not in the cart.
  const cart = [{ productId: 6, qty: 1 }, { productId: 3, qty: 1 }]
  assert.deepEqual(ids(recommend(cart)), [2, 11])
})

test('never more than the limit, 3 by default', () => {
  const cart = [{ productId: 4, qty: 1 }, { productId: 5, qty: 1 }, { productId: 9, qty: 1 }]
  assert.ok(recommend(cart).length <= MAX_RECOMMENDATIONS)
  assert.equal(recommend(cart).length, 3)
  assert.equal(recommend(cart, 2).length, 2)
  assert.equal(MAX_RECOMMENDATIONS, 3)
})

test('products already in the cart are never recommended', () => {
  const cart = [{ productId: 4, qty: 1 }, { productId: 13, qty: 1 }]
  assert.deepEqual(ids(recommend(cart)), [16])
})

test('an empty cart gets nothing', () => {
  assert.deepEqual(recommend([]), [])
})

test('a cart whose categories have no other products gets nothing', () => {
  // Bags only has the backpack.
  assert.equal(getProduct(1).category, 'Bags')
  assert.deepEqual(recommend([{ productId: 1, qty: 1 }]), [])
})

test('the result does not depend on quantities', () => {
  assert.deepEqual(recommend([{ productId: 3, qty: 5 }]), recommend([{ productId: 3, qty: 1 }]))
})
