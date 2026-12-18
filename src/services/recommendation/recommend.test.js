import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { listPopular } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)

test('recommends other products from the same category first', () => {
  // Ceramic Mug (6) is Drinkware; the only other Drinkware product is the Steel Water Bottle (2).
  const result = recommend([{ productId: 6, qty: 1 }])
  assert.equal(result[0].id, 2)
  assert.equal(result[0].category, 'Drinkware')
})

test('a category with more cart lines scores higher', () => {
  // Two Stationery lines and one Drinkware line: Stationery products outrank Drinkware ones.
  const fixed = [
    { id: 1, category: 'Drinkware', popularity: 1 },
    { id: 2, category: 'Stationery', popularity: 2 },
    { id: 3, category: 'Home', popularity: 3 },
  ]
  const cart = [{ productId: 6, qty: 1 }, { productId: 5, qty: 1 }, { productId: 15, qty: 1 }]
  assert.deepEqual(ids(recommend(cart, 3, fixed)), [2, 1, 3])
})

test('ties break by popularity, then by product id', () => {
  const fixed = [
    { id: 9, category: 'Home', popularity: 2 },
    { id: 8, category: 'Home', popularity: 2 },
    { id: 7, category: 'Home', popularity: 1 },
  ]
  assert.deepEqual(ids(recommend([], 3, fixed)), [7, 8, 9])
})

test('never recommends a product that is in the cart', () => {
  const cart = [{ productId: 6, qty: 1 }, { productId: 2, qty: 3 }]
  const result = recommend(cart, 100)
  assert.ok(!ids(result).includes(6) && !ids(result).includes(2))
  assert.equal(result.length, 14)
})

test('an empty cart gets the most popular products', () => {
  assert.deepEqual(ids(recommend([])), ids(listPopular(MAX_RECOMMENDATIONS)))
  assert.equal(recommend([]).length, 3)
})

test('returns at most the limit, 3 by default', () => {
  assert.equal(recommend([{ productId: 1, qty: 1 }]).length, MAX_RECOMMENDATIONS)
  assert.equal(recommend([{ productId: 1, qty: 1 }], 1).length, 1)
  assert.equal(recommend([], 0).length, 0)
})

test('returns nothing when every product is in the cart', () => {
  const cart = Array.from({ length: 16 }, (_, i) => ({ productId: i + 1, qty: 1 }))
  assert.deepEqual(recommend(cart), [])
})

test('ignores cart lines for unknown products', () => {
  assert.deepEqual(ids(recommend([{ productId: 999, qty: 1 }])), ids(recommend([])))
})

test('does not change the cart or the catalog order', () => {
  const cart = [{ productId: 6, qty: 1 }]
  const before = JSON.stringify(cart)
  recommend(cart)
  assert.equal(JSON.stringify(cart), before)
  assert.equal(listPopular()[0].popularity, 1)
})
