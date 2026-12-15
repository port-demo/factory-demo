import test from 'node:test'
import assert from 'node:assert/strict'
import { recommendForCart, MAX_RECOMMENDATIONS } from './index.js'
import { loadCart, addToCart } from '../cart/index.js'

const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))

test('an empty cart has no recommendations', () => {
  assert.deepEqual(recommendForCart([]), [])
})

test('a cart with a Ceramic Mug gets other Drinkware, not the mug', () => {
  const recs = recommendForCart(cartOf(6))
  assert.deepEqual(recs.map((p) => p.name), ['Steel Water Bottle'])
  assert.ok(recs.every((p) => p.category === 'Drinkware' && p.id !== 6))
})

test('products already in the cart are never recommended', () => {
  assert.deepEqual(recommendForCart(cartOf(6, 2)), [])
})

test('at most MAX_RECOMMENDATIONS, in catalog order', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.deepEqual(recommendForCart(cartOf(4)).map((p) => p.id), [13, 16]) // Home
  const many = recommendForCart(cartOf(3, 4, 7)) // Audio, Home, Apparel
  assert.equal(many.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(many.map((p) => p.id), [11, 12, 13])
})

test('recommends across the categories of all cart lines', () => {
  assert.deepEqual(recommendForCart(cartOf(6, 9)).map((p) => p.id), [2, 14]) // Drinkware, Tech
})

test('shows fewer rather than unrelated items', () => {
  assert.deepEqual(recommendForCart(cartOf(1)), []) // Bags has one product
})

test('ignores unknown product ids', () => {
  assert.deepEqual(recommendForCart(cartOf(999)), [])
})

test('adding a suggestion removes it from the list', () => {
  const cart = addToCart(loadCart(), 6)
  const [first] = recommendForCart(cart)
  assert.ok(first)
  assert.ok(!recommendForCart(addToCart(cart, first.id)).some((p) => p.id === first.id))
})
