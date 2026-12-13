import test from 'node:test'
import assert from 'node:assert/strict'
import { getRecommendations, MIN_RECOMMENDATIONS, MAX_RECOMMENDATIONS } from './recommendations.js'
import { products, popularProductIds } from './data/products.js'

const ids = (list) => list.map((p) => p.id)

test('returns popular products in list order, capped at the max', () => {
  const recs = getRecommendations(products, popularProductIds, [])
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(ids(recs), popularProductIds.slice(0, MAX_RECOMMENDATIONS))
})

test('skips products already in the cart and backfills with the next popular one', () => {
  const cart = [{ productId: popularProductIds[0], qty: 1 }]
  const recs = getRecommendations(products, popularProductIds, cart)
  assert.ok(!ids(recs).includes(popularProductIds[0]))
  assert.deepEqual(ids(recs), popularProductIds.slice(1, MAX_RECOMMENDATIONS + 1))
})

test('respects a smaller limit', () => {
  const recs = getRecommendations(products, popularProductIds, [], MIN_RECOMMENDATIONS)
  assert.equal(recs.length, MIN_RECOMMENDATIONS)
})

test('returns [] for an empty popular list', () => {
  assert.deepEqual(getRecommendations(products, [], []), [])
})

test('returns [] when fewer than the minimum remain eligible', () => {
  const popular = popularProductIds.slice(0, MIN_RECOMMENDATIONS)
  const cart = [{ productId: popular[0], qty: 1 }]
  assert.deepEqual(getRecommendations(products, popular, cart), [])
})

test('ignores popular ids that are not in the catalog', () => {
  const popular = [999, ...popularProductIds]
  const recs = getRecommendations(products, popular, [])
  assert.ok(!ids(recs).includes(999))
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
})
