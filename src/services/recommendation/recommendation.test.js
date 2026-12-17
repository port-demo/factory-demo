import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS, POPULAR_PRODUCT_IDS } from './index.js'
import { listProducts } from '../catalog/index.js'

const ids = (cart) => recommend(cart).map((p) => p.id)

test('an empty cart gets the most popular products', () => {
  assert.deepEqual(ids([]), POPULAR_PRODUCT_IDS.slice(0, MAX_RECOMMENDATIONS))
})

test('products already in the cart are never suggested', () => {
  const cart = POPULAR_PRODUCT_IDS.slice(0, 5).map((productId) => ({ productId, qty: 1 }))
  const inCart = cart.map((l) => l.productId)
  for (const id of ids(cart)) assert.equal(inCart.includes(id), false)
  assert.equal(recommend(cart).length, MAX_RECOMMENDATIONS)
})

test('never more than 3 recommendations', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.ok(recommend([{ productId: 4, qty: 1 }]).length <= 3)
  assert.ok(recommend([]).length <= 3)
})

test('same-category products come first, most popular first', () => {
  // Home: Desk Lamp (4) in the cart; Throw Blanket (16) and Plant Pot (13) are the other Home products.
  assert.deepEqual(ids([{ productId: 4, qty: 1 }]).slice(0, 2), [16, 13])
})

test('fills up with popular products when fewer than 3 share a category', () => {
  // Bags has only the backpack, which is in the cart, so all 3 come from the popular ranking.
  const result = ids([{ productId: 1, qty: 2 }])
  assert.equal(result.length, 3)
  assert.equal(result.includes(1), false)
  assert.deepEqual(result, [3, 2, 14])
})

test('the list changes when the cart changes', () => {
  const before = ids([{ productId: 4, qty: 1 }])
  const after = ids([{ productId: 4, qty: 1 }, { productId: 16, qty: 1 }])
  assert.ok(before.includes(16))
  assert.equal(after.includes(16), false)
})

test('quantities do not change the result', () => {
  assert.deepEqual(ids([{ productId: 4, qty: 1 }]), ids([{ productId: 4, qty: 7 }]))
})

test('the popular ranking only names real products', () => {
  const real = listProducts().map((p) => p.id)
  for (const id of POPULAR_PRODUCT_IDS) assert.ok(real.includes(id), String(id))
})
