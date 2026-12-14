import test from 'node:test'
import assert from 'node:assert/strict'
import { getRecommendations } from './index.js'
import { POPULAR_PRODUCT_IDS } from './recommendation.js'
import { getCurrentUser } from '../profile/index.js'
import { getProduct } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)

test('favorites match: only favorite categories, at most 4, in catalog order', () => {
  const recs = getRecommendations({ favoriteCategories: ['Audio', 'Tech', 'Fitness'] }, [])
  assert.deepEqual(ids(recs), [3, 8, 9, 11])
  assert.ok(recs.length <= 4)
  assert.ok(recs.every((p) => ['Audio', 'Tech', 'Fitness'].includes(p.category)))
})

test('a single favorite category returns just its products', () => {
  assert.deepEqual(ids(getRecommendations({ favoriteCategories: ['Bags'] }, [])), [1])
})

test('empty favorites fall back to popular products', () => {
  assert.deepEqual(ids(getRecommendations({ favoriteCategories: [] }, [])), POPULAR_PRODUCT_IDS.slice(0, 4))
})

test('a user without a favorites list falls back to popular products', () => {
  assert.deepEqual(ids(getRecommendations({}, [])), POPULAR_PRODUCT_IDS.slice(0, 4))
})

test('favorites that match no product fall back to popular products', () => {
  assert.deepEqual(ids(getRecommendations({ favoriteCategories: ['Garden'] }, [])), POPULAR_PRODUCT_IDS.slice(0, 4))
})

test('items in the cart are never recommended', () => {
  const cart = [{ productId: 3, qty: 1 }, { productId: 9, qty: 2 }]
  const recs = getRecommendations({ favoriteCategories: ['Audio', 'Tech', 'Fitness'] }, cart)
  assert.deepEqual(ids(recs), [8, 11, 14])
})

test('items in the cart are left out of the popular fallback too', () => {
  const recs = getRecommendations({ favoriteCategories: [] }, [{ productId: 3, qty: 1 }])
  assert.deepEqual(ids(recs), [1, 2, 14, 8])
})

test('when every favorite product is in the cart, popular products are shown', () => {
  const recs = getRecommendations({ favoriteCategories: ['Bags'] }, [{ productId: 1, qty: 1 }])
  assert.deepEqual(ids(recs), [3, 2, 14, 8])
})

test('the signed-in user gets recommendations that are real catalog products', () => {
  const recs = getRecommendations(getCurrentUser(), [])
  assert.ok(recs.length > 0 && recs.length <= 4)
  for (const p of recs) assert.equal(getProduct(p.id), p)
})
