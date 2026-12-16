import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct, listPopularProducts } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)
const cartOf = (...productIds) => productIds.map((productId) => ({ productId, qty: 1 }))

test('an empty cart gets the 3 most popular products', () => {
  assert.deepEqual(ids(recommend([])), ids(listPopularProducts().slice(0, 3)))
})

test('suggests products from the categories of the cart, in popularity order', () => {
  // 6 Ceramic Mug is Drinkware, 2 Steel Water Bottle is the other Drinkware product.
  const result = recommend(cartOf(6))
  assert.equal(result[0].id, 2)
  assert.equal(getProduct(result[0].id).category, 'Drinkware')
})

test('fills up with popular products when fewer than 3 share a category, with no duplicates', () => {
  const result = recommend(cartOf(6))
  assert.equal(result.length, 3)
  assert.equal(new Set(ids(result)).size, 3)
  assert.equal(result.filter((p) => p.category === 'Drinkware').length, 1)
})

test('never suggests a product that is in the cart', () => {
  const cart = cartOf(3, 6, 2, 5)
  const inCart = new Set(cart.map((l) => l.productId))
  for (const p of recommend(cart)) assert.ok(!inCart.has(p.id), `${p.name} is in the cart`)
})

test('empty-cart popular items skip nothing and cart items are skipped when popular', () => {
  const top = listPopularProducts()[0].id
  assert.ok(!ids(recommend(cartOf(top))).includes(top))
})

test('returns at most 3 by default and honours a custom limit', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.equal(recommend(cartOf(1, 2, 3)).length, 3)
  assert.equal(recommend([], 5).length, 5)
  assert.equal(recommend([], 1).length, 1)
  assert.deepEqual(recommend([], 0), [])
})

test('unknown product ids in the cart are skipped silently', () => {
  assert.deepEqual(ids(recommend(cartOf(999))), ids(recommend([])))
  assert.deepEqual(ids(recommend(cartOf(999, 6))), ids(recommend(cartOf(6))))
})

test('the order is stable and the cart is not modified', () => {
  const cart = cartOf(6, 5)
  const before = JSON.stringify(cart)
  assert.deepEqual(ids(recommend(cart)), ids(recommend(cart)))
  assert.equal(JSON.stringify(cart), before)
})
