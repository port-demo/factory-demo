import test from 'node:test'
import assert from 'node:assert/strict'
import { suggestProducts, MAX_SUGGESTIONS } from './index.js'
import { getProduct } from '../catalog/index.js'

const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))
const categories = (products) => products.map((p) => p.category)

test('suggests products from the same categories as the cart items', () => {
  const out = suggestProducts(cartOf(6), []) // Ceramic Mug, Drinkware
  assert.deepEqual(out.map((p) => p.id), [2]) // Steel Water Bottle
})

test('includes products from the preferred categories', () => {
  const out = suggestProducts(cartOf(6), ['Tech'])
  assert.deepEqual(out.map((p) => p.id), [2, 9, 14])
})

test('never suggests a product already in the cart', () => {
  const out = suggestProducts(cartOf(2, 6), ['Drinkware'])
  assert.equal(out.length, 0)
  const ids = suggestProducts(cartOf(9), ['Tech']).map((p) => p.id)
  assert.ok(!ids.includes(9))
  assert.deepEqual(ids, [14])
})

test('ranks a product matching both the cart and the preferences first', () => {
  const out = suggestProducts(cartOf(6), ['Stationery', 'Drinkware'])
  assert.equal(out[0].id, 2) // Drinkware: cart category and preferred
  assert.deepEqual(categories(out), ['Drinkware', 'Stationery', 'Stationery'])
})

test('shows at most MAX_SUGGESTIONS, or the given limit', () => {
  assert.equal(suggestProducts(cartOf(6), ['Home', 'Tech', 'Audio']).length, MAX_SUGGESTIONS)
  assert.equal(suggestProducts(cartOf(6), ['Home', 'Tech', 'Audio'], 1).length, 1)
})

test('an empty cart falls back to the preferred categories, and to nothing without them', () => {
  assert.deepEqual(suggestProducts([], ['Fitness']).map((p) => p.id), [8])
  assert.deepEqual(suggestProducts([], []), [])
  assert.deepEqual(suggestProducts([]), [])
})

test('ignores cart lines for unknown products and unknown preferred categories', () => {
  assert.equal(getProduct(999), undefined)
  assert.deepEqual(suggestProducts(cartOf(999), ['Nope']), [])
})
