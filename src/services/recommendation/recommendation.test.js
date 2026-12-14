import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { POPULAR_IDS } from './recommendation.js'
import { listProducts, getProduct } from '../catalog/index.js'

const line = (productId, qty = 1) => ({ productId, qty })
const ids = (items) => items.map((p) => p.id)

test('empty cart shows exactly the 4 most popular items', () => {
  assert.deepEqual(ids(recommend([])), POPULAR_IDS.slice(0, 4))
})

test('popular list covers the catalog exactly once', () => {
  assert.deepEqual([...POPULAR_IDS].sort((a, b) => a - b), listProducts().map((p) => p.id).sort((a, b) => a - b))
})

test('a cart with a Ceramic Mug shows other Drinkware first, never the mug', () => {
  const result = recommend([line(6)])
  assert.equal(result[0].category, 'Drinkware')
  assert.equal(result[0].id, 2)
  assert.ok(!ids(result).includes(6))
})

test('same-category items come before popular items from other categories', () => {
  const result = recommend([line(3)]) // Audio: Bluetooth Speaker is the only other Audio item
  assert.equal(result[0].id, 11)
  assert.equal(result.length, MAX_RECOMMENDATIONS)
})

test('fills up with popular items when there are few category matches', () => {
  const result = recommend([line(6)])
  assert.equal(result.length, 4)
  assert.deepEqual(ids(result), [2, 3, 1, 8]) // bottle, then the most popular others
})

test('never recommends an item already in the cart', () => {
  const cart = [line(3), line(1), line(2, 3), line(8)]
  const result = recommend(cart)
  for (const l of cart) assert.ok(!ids(result).includes(l.productId))
  assert.equal(result.length, 4)
})

test('never more than the limit and no duplicates', () => {
  for (const cart of [[], [line(6), line(5, 2)], [line(1), line(2), line(3)]]) {
    const result = recommend(cart)
    assert.ok(result.length <= MAX_RECOMMENDATIONS)
    assert.equal(new Set(ids(result)).size, result.length)
  }
  assert.equal(recommend([], 2).length, 2)
})

test('returns fewer items when the cart holds almost the whole catalog', () => {
  const cart = listProducts().slice(0, 14).map((p) => line(p.id))
  assert.equal(recommend(cart).length, 2)
})

test('ignores unknown products in the cart', () => {
  assert.deepEqual(ids(recommend([line(999)])), POPULAR_IDS.slice(0, 4))
})

test('returns catalog products', () => {
  for (const p of recommend([line(6)])) assert.deepEqual(p, getProduct(p.id))
})
