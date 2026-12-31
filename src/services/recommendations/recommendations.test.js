import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './recommendations.js'
import { getRecommendations } from './index.js'
import { listProducts } from '../catalog/index.js'
import { recordViewed, recordAdded, clearHistory } from '../profile/index.js'

const products = [
  { id: 1, category: 'A' }, { id: 2, category: 'A' }, { id: 3, category: 'B' },
  { id: 4, category: 'B' }, { id: 5, category: 'C' }, { id: 6, category: 'C' }, { id: 7, category: 'D' },
]
const score = { 1: 10, 2: 20, 3: 30, 4: 40, 5: 50, 6: 60, 7: 70 }
const popularity = (id) => score[id]
const none = { viewed: [], added: [] }
const ids = (list) => list.map((p) => p.id)

test('never recommends a product that is already in the cart', () => {
  const cart = [{ productId: 1, qty: 1 }, { productId: 3, qty: 2 }]
  const out = ids(recommend({ products, cart, history: none, popularity, limit: 10 }))
  assert.ok(!out.includes(1) && !out.includes(3))
  assert.equal(out.length, 5)
})

test('returns at most 4 products by default', () => {
  assert.equal(MAX_RECOMMENDATIONS, 4)
  assert.equal(recommend({ products, cart: [], history: none, popularity }).length, 4)
})

test('products in a cart category rank first', () => {
  const cart = [{ productId: 1, qty: 1 }]
  assert.equal(recommend({ products, cart, history: none, popularity })[0].id, 2)
})

test('ties are broken by popularity', () => {
  const cart = [{ productId: 1, qty: 1 }, { productId: 5, qty: 1 }]
  // A and C score the same; 6 is more popular than 2
  assert.deepEqual(ids(recommend({ products, cart, history: none, popularity, limit: 2 })), [6, 2])
})

test('history changes the ranking for the same cart', () => {
  const cart = [{ productId: 1, qty: 1 }]
  const before = ids(recommend({ products, cart, history: none, popularity }))
  const after = ids(recommend({ products, cart, history: { viewed: [], added: [5, 6] }, popularity }))
  assert.equal(before[0], 2)
  assert.deepEqual(after.slice(0, 2), [6, 5])
  assert.notDeepEqual(before, after)
})

test('an added product weighs more than a viewed one', () => {
  const out = recommend({ products, cart: [], history: { viewed: [3], added: [5] }, popularity, limit: 1 })
  assert.equal(out[0].category, 'C')
})

test('ignores history ids that are not in the catalog', () => {
  const out = recommend({ products, cart: [], history: { viewed: [999], added: [] }, popularity, limit: 1 })
  assert.equal(out[0].id, 7)
})

test('with an empty cart and no history it falls back to the most popular products', () => {
  assert.deepEqual(ids(recommend({ products, cart: [], history: none, popularity })), [7, 6, 5, 4])
})

test('the service uses the real catalog and the signed-in shopper history', () => {
  clearHistory()
  const cart = [{ productId: 6, qty: 1 }, { productId: 5, qty: 2 }] // Drinkware, Stationery
  const base = getRecommendations(cart)
  assert.ok(base.length <= 4)
  assert.ok(base.every((p) => p.id !== 6 && p.id !== 5))
  const categories = new Set(base.map((p) => p.category))
  assert.ok(categories.has('Drinkware') || categories.has('Stationery'))

  const audio = listProducts().filter((p) => p.category === 'Audio').map((p) => p.id)
  for (const id of audio) recordAdded(id)
  recordViewed(audio[0])
  const withHistory = getRecommendations(cart)
  assert.ok(withHistory.slice(0, 2).every((p) => p.category === 'Audio'))
  assert.notDeepEqual(base.map((p) => p.id), withHistory.map((p) => p.id))
  clearHistory()
})

test('empty cart and no history shows popular items', () => {
  clearHistory()
  const out = getRecommendations([])
  assert.equal(out.length, 4)
  assert.deepEqual(ids(out), [3, 2, 6, 1])
})
