import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './recommendation.js'
import { getRecommendations } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)
const line = (productId) => ({ productId, qty: 1 })
const catalog = listProducts()

test('shows at most 4 recommendations', () => {
  assert.equal(MAX_RECOMMENDATIONS, 4)
  assert.equal(recommend(catalog, [line(6)], []).length, 4)
})

test('never recommends an item already in the cart', () => {
  const cart = [line(2), line(6), line(3)]
  const out = ids(recommend(catalog, cart, [], 16))
  for (const l of cart) assert.ok(!out.includes(l.productId))
  assert.equal(out.length, 13)
})

test('favours the categories of the cart items', () => {
  // Ceramic Mug is Drinkware: the other Drinkware item comes first.
  assert.equal(recommend(catalog, [line(6)], [])[0].id, 2)
})

test('cart items weigh more than viewed items', () => {
  // Cart: Audio (3 pts). Viewed: Home (1 pt each, twice = 2 pts). Audio still wins.
  const out = recommend(catalog, [line(3)], [4, 13])
  assert.equal(getProduct(out[0].id).category, 'Audio')
})

test('viewed items change the order of recommendations', () => {
  const without = ids(recommend(catalog, [line(6)], []))
  const withViews = ids(recommend(catalog, [line(6)], [14, 9, 14]))
  assert.notDeepEqual(withViews, without)
  assert.ok(withViews.indexOf(9) < without.indexOf(9) || !without.includes(9))
  assert.equal(getProduct(withViews[1]).category, 'Tech')
})

test('viewed items alone drive recommendations when the cart is empty', () => {
  const out = recommend(catalog, [], [8])
  assert.equal(out[0].category, 'Fitness')
})

test('empty cart and no views fall back to the most popular items', () => {
  const popular = [...catalog].sort((a, b) => a.popularity - b.popularity).slice(0, 4)
  assert.deepEqual(ids(recommend(catalog, [], [])), ids(popular))
})

test('popularity ranks are unique positive integers', () => {
  const ranks = catalog.map((p) => p.popularity)
  assert.ok(ranks.every((r) => Number.isInteger(r) && r > 0))
  assert.equal(new Set(ranks).size, ranks.length)
})

test('ignores unknown viewed ids', () => {
  assert.deepEqual(ids(recommend(catalog, [], [999, -1])), ids(recommend(catalog, [], [])))
})

test('getRecommendations uses the catalog and falls back to an empty history when none is given', () => {
  const out = getRecommendations([line(6)], [])
  assert.equal(out.length, 4)
  assert.ok(!ids(out).includes(6))
  // With no history argument it reads the profile; in Node there is no browser storage, so same result.
  assert.deepEqual(ids(getRecommendations([line(6)])), ids(out))
})

test('adding a recommendation to the cart removes it from the list', () => {
  const first = recommend(catalog, [line(6)], [])[0]
  assert.ok(!ids(recommend(catalog, [line(6), line(first.id)], [])).includes(first.id))
})
