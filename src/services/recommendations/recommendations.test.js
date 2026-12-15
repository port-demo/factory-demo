import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct } from '../catalog/index.js'

const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))
const categories = (products) => products.map((p) => p.category)

test('an empty cart gets no recommendations', () => {
  assert.deepEqual(recommend([]), [])
})

test('same category comes first', () => {
  // Wireless Earbuds (Audio): the other Audio product leads.
  const recs = recommend(cartOf(3))
  assert.equal(recs[0].id, 11)
  assert.equal(recs[0].category, 'Audio')
})

test('complementary categories fill in after the same category', () => {
  // Audio is complemented by Tech.
  const recs = recommend(cartOf(3))
  assert.deepEqual(categories(recs), ['Audio', 'Tech', 'Tech'])
  assert.deepEqual(recs.map((p) => p.id), [11, 9, 14])
})

test('complementary pairs work both ways', () => {
  assert.ok(recommend(cartOf(1)).some((p) => p.category === 'Drinkware')) // Bags -> Drinkware
  assert.ok(recommend(cartOf(2)).some((p) => p.category === 'Bags')) // Drinkware -> Bags
  assert.ok(recommend(cartOf(5)).some((p) => p.category === 'Home')) // Stationery -> Home
})

test('never suggests a product already in the cart', () => {
  const cart = cartOf(3, 11, 9)
  const ids = recommend(cart).map((p) => p.id)
  for (const l of cart) assert.ok(!ids.includes(l.productId))
  assert.deepEqual(ids, [14])
})

test('returns at most 3, and respects a smaller limit', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.equal(recommend(cartOf(4)).length, 3) // Home has 2 others, plus Stationery
  assert.equal(recommend(cartOf(4), 1).length, 1)
  assert.deepEqual(recommend(cartOf(4), 0), [])
})

test('the order is stable and the same for the same cart', () => {
  assert.deepEqual(recommend(cartOf(6, 5)), recommend(cartOf(6, 5)))
  assert.deepEqual(recommend(cartOf(6, 5)).map((p) => p.id), [2, 15, 1])
})

test('quantities do not change the result', () => {
  assert.deepEqual(recommend([{ productId: 3, qty: 5 }]), recommend(cartOf(3)))
})

test('unknown products in the cart are ignored', () => {
  assert.deepEqual(recommend(cartOf(999)), [])
  assert.deepEqual(recommend(cartOf(999, 3)), recommend(cartOf(3)))
})

test('a category with no complement only suggests its own', () => {
  assert.deepEqual(recommend(cartOf(7)).map((p) => p.id), [12]) // Apparel
  assert.deepEqual(recommend(cartOf(8)), []) // Fitness has one product and no complement
})

test('returns real catalog products', () => {
  for (const p of recommend(cartOf(3))) assert.equal(getProduct(p.id), p)
})
