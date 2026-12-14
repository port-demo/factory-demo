import test from 'node:test'
import assert from 'node:assert/strict'
import { suggestions, MAX_SUGGESTIONS } from './index.js'

const ids = (cart, limit) => suggestions(cart, limit).map((p) => p.id)

test('an empty cart has no suggestions', () => {
  assert.deepEqual(suggestions([]), [])
})

test('suggests other products of the same category, not the one in the cart', () => {
  assert.deepEqual(ids([{ productId: 6, qty: 1 }]), [2])
})

test('never suggests a product that is already in the cart', () => {
  assert.deepEqual(ids([{ productId: 6, qty: 1 }, { productId: 2, qty: 1 }]), [])
})

test('suggests from every category in the cart', () => {
  // Drinkware (1) and Audio (1): by product id
  assert.deepEqual(ids([{ productId: 6, qty: 1 }, { productId: 3, qty: 1 }]), [2, 11])
})

test('categories with more items in the cart come first', () => {
  // Home x3 outranks Drinkware x1, even though Drinkware product 2 has the lower id
  assert.deepEqual(ids([{ productId: 6, qty: 1 }, { productId: 4, qty: 3 }]), [13, 16, 2])
})

test('shows at most 3 suggestions by default, and honours a limit', () => {
  const cart = [{ productId: 4, qty: 1 }]
  assert.equal(MAX_SUGGESTIONS, 3)
  assert.deepEqual(ids(cart), [13, 16])
  assert.equal(ids([{ productId: 6, qty: 1 }, { productId: 3, qty: 1 }, { productId: 7, qty: 1 }]).length, 3)
  assert.equal(ids([{ productId: 6, qty: 1 }, { productId: 3, qty: 1 }, { productId: 7, qty: 1 }], 1).length, 1)
})

test('ignores unknown products in the cart', () => {
  assert.deepEqual(suggestions([{ productId: 999, qty: 1 }]), [])
})
