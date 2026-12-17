import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { POPULARITY } from './popularity.js'
import { listProducts, getProduct } from '../catalog/index.js'

const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))

test('an empty cart gets no recommendations', () => {
  assert.deepEqual(recommend([]), [])
  assert.deepEqual(recommend(undefined), [])
})

test('returns at most 3 products, none already in the cart', () => {
  const cart = cartOf(6, 5)
  const recs = recommend(cart)
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  for (const p of recs) assert.ok(!cart.some((l) => l.productId === p.id), `${p.name} is already in the cart`)
})

test('same-category products rank above other categories', () => {
  // Ceramic Mug (Drinkware): the Steel Water Bottle is the only other Drinkware product and must come first,
  // even though Wireless Earbuds are more popular.
  const recs = recommend(cartOf(6))
  assert.equal(recs[0].id, 2)
  assert.ok(POPULARITY[3] > POPULARITY[2])
})

test('equal ranks are ordered by popularity', () => {
  // Desk Lamp (Home): Plant Pot and Throw Blanket are Home; Throw Blanket is more popular.
  const recs = recommend(cartOf(4))
  assert.deepEqual(recs.slice(0, 2).map((p) => p.id), [16, 13])
})

test('remaining slots are filled by the most popular products', () => {
  // Ceramic Mug: one Drinkware match, then the two most popular others (Earbuds, Backpack).
  assert.deepEqual(recommend(cartOf(6)).map((p) => p.id), [2, 3, 1])
})

test('a product leaves the list once it is in the cart', () => {
  const before = recommend(cartOf(6)).map((p) => p.id)
  const after = recommend(cartOf(6, before[0])).map((p) => p.id)
  assert.ok(!after.includes(before[0]))
  assert.equal(after.length, MAX_RECOMMENDATIONS)
})

test('is deterministic and does not modify the cart', () => {
  const cart = cartOf(6, 5)
  const snapshot = structuredClone(cart)
  assert.deepEqual(recommend(cart), recommend(structuredClone(cart)))
  assert.deepEqual(cart, snapshot)
})

test('returns catalog products', () => {
  for (const p of recommend(cartOf(1))) assert.equal(p, getProduct(p.id))
})

test('every catalog product has a popularity score', () => {
  for (const p of listProducts()) assert.ok(typeof POPULARITY[p.id] === 'number', `${p.name} has no score`)
})

test('a cart holding almost everything returns fewer than 3', () => {
  const all = listProducts().map((p) => p.id)
  assert.equal(recommend(cartOf(...all.slice(0, -2))).length, 2)
  assert.deepEqual(recommend(cartOf(...all)), [])
})
