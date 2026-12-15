import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct, listPopularProducts } from '../catalog/index.js'

const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))

test('an empty cart gets the 4 most popular products', () => {
  const recs = recommend([])
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(recs.map((p) => p.id), listPopularProducts(4).map((p) => p.id))
})

test('products in the same category as a cart item come first, then popular ones', () => {
  // Ceramic Mug (Drinkware) shares a category with Steel Water Bottle.
  const recs = recommend(cartOf(6))
  assert.equal(recs[0].id, 2)
  assert.equal(getProduct(recs[0].id).category, 'Drinkware')
  assert.deepEqual(recs.slice(1).map((p) => p.id), listPopularProducts().filter((p) => ![6, 2].includes(p.id)).slice(0, 3).map((p) => p.id))
})

test('same-category products are ordered by popularity', () => {
  // Desk Lamp (Home): Plant Pot (13) and Throw Blanket (16) are Home; Plant Pot is more popular.
  const recs = recommend(cartOf(4))
  assert.deepEqual(recs.slice(0, 2).map((p) => p.id), [13, 16])
})

test('a cart with several categories prefers products from any of them', () => {
  const recs = recommend(cartOf(6, 4))
  const first = recs.slice(0, 3).map((p) => p.category)
  assert.ok(first.every((c) => c === 'Drinkware' || c === 'Home'))
})

test('a product in the cart is never recommended', () => {
  const ids = [3, 1, 2, 6, 14]
  const recs = recommend(cartOf(...ids))
  for (const p of recs) assert.ok(!ids.includes(p.id), `${p.name} is in the cart`)
})

test('never returns more than 4 recommendations, and honours a smaller limit', () => {
  assert.ok(recommend(cartOf(1)).length <= 4)
  assert.equal(recommend(cartOf(1), 2).length, 2)
})

test('returns what exists when fewer than 4 products qualify, and nothing when none do', () => {
  const all = Array.from({ length: 16 }, (_, i) => i + 1)
  assert.equal(recommend(cartOf(...all.slice(0, 14))).length, 2)
  assert.deepEqual(recommend(cartOf(...all)), [])
})

test('quantities and repeated lines do not change the result', () => {
  assert.deepEqual(recommend([{ productId: 6, qty: 5 }]), recommend(cartOf(6)))
})

test('does not change the cart or the catalog', () => {
  const cart = cartOf(6)
  const before = JSON.stringify(cart)
  recommend(cart)
  assert.equal(JSON.stringify(cart), before)
  assert.equal(listPopularProducts(1)[0].id, 3)
})
