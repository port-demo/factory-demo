import test from 'node:test'
import assert from 'node:assert/strict'
import { getRecommendations, tryGetRecommendations, recordView, getViewedIds, MAX_VIEWED } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v) } }
}
const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))
const ids = (products) => products.map((p) => p.id)

test('a cart with a Ceramic Mug gets up to 4 recommendations, none already in the cart', () => {
  const cart = cartOf(6, 5)
  const recs = getRecommendations(cart, 'u_1', 4, [])
  assert.equal(recs.length, 4)
  assert.ok(!ids(recs).includes(6) && !ids(recs).includes(5))
  assert.equal(new Set(ids(recs)).size, recs.length)
})

test('same-category products rank first for a cart item', () => {
  const recs = getRecommendations(cartOf(6), 'nobody', 4, [])
  assert.equal(recs[0].category, getProduct(6).category)
})

test('out-of-stock products are never recommended', () => {
  const outOfStock = listProducts().filter((p) => !p.inStock)
  assert.ok(outOfStock.length > 0)
  for (const cart of [[], cartOf(6), cartOf(1, 2, 3)]) {
    const recs = getRecommendations(cart, 'u_1', 100, [])
    for (const p of outOfStock) assert.ok(!ids(recs).includes(p.id), `${p.name} is out of stock`)
  }
})

test('empty cart and no history shows popular in-stock products', () => {
  const recs = getRecommendations([], 'new_user', 4, [])
  assert.deepEqual(ids(recs), [6, 3, 5, 2])
  assert.ok(recs.every((p) => p.inStock))
})

test('tops up with popular products when few products match', () => {
  const recs = getRecommendations(cartOf(1), 'new_user', 4, [])
  assert.equal(recs.length, 4)
})

test('the limit is respected and defaults to 4', () => {
  assert.equal(getRecommendations([], 'new_user', 2, []).length, 2)
  assert.equal(getRecommendations([], 'new_user', undefined, []).length, 4)
})

test('viewed products change the ranking', () => {
  const without = getRecommendations([], 'new_user', 4, [])
  const withViews = getRecommendations([], 'new_user', 4, [8]) // Yoga Mat: Fitness
  assert.notDeepEqual(ids(without), ids(withViews))
  assert.equal(withViews[0].category, 'Fitness')
})

test('past orders change the ranking', () => {
  const guest = getRecommendations([], 'new_user', 16, [])
  const alex = getRecommendations([], 'u_1', 16, [])
  assert.notDeepEqual(ids(guest), ids(alex))
})

test('items bought together with a cart item are boosted', () => {
  // u_1 once ordered the Mug with the Plant Pot, so a Mug in the cart lifts the Plant Pot.
  const withHistory = ids(getRecommendations(cartOf(6), 'u_1', 16, []))
  const withoutHistory = ids(getRecommendations(cartOf(6), 'new_user', 16, []))
  assert.ok(withHistory.indexOf(13) < withoutHistory.indexOf(13))
})

test('recordView stores only product ids, most recent first, without duplicates', () => {
  const storage = memoryStorage()
  recordView(3, storage)
  recordView(5, storage)
  recordView(3, storage)
  assert.deepEqual(getViewedIds(storage), [3, 5])
  assert.match(storage.getItem('shop.viewedProductIds'), /^\[[\d,]+\]$/)
})

test('recordView ignores unknown products and caps the history', () => {
  const storage = memoryStorage()
  recordView(999, storage)
  assert.deepEqual(getViewedIds(storage), [])
  for (let i = 0; i < 3; i++) for (const p of listProducts()) recordView(p.id, storage)
  assert.equal(getViewedIds(storage).length, MAX_VIEWED)
})

test('viewed ids survive corrupt or missing storage', () => {
  assert.deepEqual(getViewedIds(memoryStorage({ 'shop.viewedProductIds': 'not json' })), [])
  assert.deepEqual(getViewedIds(undefined), [])
  const broken = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } }
  assert.deepEqual(getViewedIds(broken), [])
  assert.deepEqual(recordView(3, broken), [3])
})

test('a failing service hides recommendations instead of throwing', () => {
  assert.throws(() => getRecommendations(null, 'u_1', 4, []))
  assert.deepEqual(tryGetRecommendations(null, 'u_1', 4, []), [])
})
