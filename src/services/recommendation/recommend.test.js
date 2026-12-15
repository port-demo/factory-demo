import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const cartOf = (...productIds) => productIds.map((productId) => ({ productId, qty: 1 }))
const ids = (list) => list.map((p) => p.id)

test('recommends products in the same category as a cart item, in catalog order', () => {
  // Ceramic Mug (6) is Drinkware; the other Drinkware product is Steel Water Bottle (2).
  assert.deepEqual(ids(recommend(cartOf(6))), [2])
  const r = recommend(cartOf(4)) // Home: Plant Pot (13) after Desk Lamp; Throw Blanket (16) is out of stock
  assert.deepEqual(ids(r), [13])
})

test('uses the categories of every cart item', () => {
  const categories = new Set(recommend(cartOf(6, 4)).map((p) => p.category))
  assert.deepEqual([...categories].sort(), ['Drinkware', 'Home'])
})

test('never recommends a product already in the cart', () => {
  assert.deepEqual(recommend(cartOf(6, 2)), [])
})

test('never recommends an out-of-stock product', () => {
  const outOfStock = listProducts().filter((p) => p.inStock === false).map((p) => p.id)
  assert.ok(outOfStock.length >= 2)
  // A cart holding one product of every category would otherwise qualify the out-of-stock ones.
  const cart = cartOf(...listProducts().filter((p) => p.inStock !== false).map((p) => p.id).slice(0, 8))
  const all = ids(recommend(cart, 100))
  for (const id of outOfStock) assert.ok(!all.includes(id), `product ${id} is out of stock`)
  assert.ok(ids(recommend(cartOf(4), 100)).includes(13) && !ids(recommend(cartOf(4), 100)).includes(16))
})

test('a product with no inStock field counts as in stock', () => {
  assert.equal(getProduct(2).inStock, undefined)
  assert.ok(ids(recommend(cartOf(6))).includes(2))
})

test('returns at most 4 recommendations', () => {
  assert.equal(MAX_RECOMMENDATIONS, 4)
  // Six products qualify across these seven categories, but only the first 4 in catalog order are returned.
  const cart = cartOf(6, 4, 5, 3, 9, 7, 8)
  assert.equal(recommend(cart, 100).length, 6)
  assert.deepEqual(ids(recommend(cart)), [2, 11, 12, 13])
  assert.equal(recommend(cart, 1).length, 1)
})

test('an empty cart recommends nothing', () => {
  assert.deepEqual(recommend([]), [])
  assert.deepEqual(recommend(), [])
})

test('ignores cart lines for unknown products', () => {
  assert.deepEqual(recommend(cartOf(999)), [])
})
