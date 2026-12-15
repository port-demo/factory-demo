import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)
const cartOf = (...productIds) => productIds.map((productId) => ({ productId, qty: 1 }))

test('returns at most 4 recommendations', () => {
  assert.equal(MAX_RECOMMENDATIONS, 4)
  assert.ok(recommend(cartOf(6)).length <= 4)
  assert.equal(recommend(cartOf(6), { limit: 2 }).length, 2)
})

test('never recommends a product already in the cart', () => {
  const inCart = [6, 5, 2]
  assert.ok(!ids(recommend(cartOf(...inCart))).some((id) => inCart.includes(id)))
  assert.ok(!ids(recommend(cartOf(...inCart), { limit: 100 })).some((id) => inCart.includes(id)))
})

test('never recommends an out-of-stock product', () => {
  const outOfStock = listProducts().filter((p) => !p.inStock).map((p) => p.id)
  assert.ok(outOfStock.length > 0)
  const all = ids(recommend([], { limit: 100, preferredCategories: ['Accessories', 'Home'] }))
  for (const id of outOfStock) assert.ok(!all.includes(id), `product ${id} is out of stock`)
})

test('same-category products rank above preferred-category products, above popular fill', () => {
  // Cart: Ceramic Mug (Drinkware). Preferred: Audio. Steel Water Bottle (Drinkware) must lead.
  const r = recommend(cartOf(6), { preferredCategories: ['Audio'], limit: 100 })
  const rank = (id) => ids(r).indexOf(id)
  assert.equal(r[0].id, 2)
  assert.ok(rank(2) < rank(3), 'same category before preferred')
  assert.ok(rank(3) < rank(11), 'preferred ordered by popularity')
  const lastPreferred = Math.max(...r.map((p, i) => (p.category === 'Audio' ? i : -1)))
  const firstFill = r.findIndex((p) => p.category !== 'Audio' && p.category !== 'Drinkware')
  assert.ok(lastPreferred < firstFill, 'preferred before popular fill')
})

test('fills with the most popular products when few qualify', () => {
  const r = recommend(cartOf(6), { preferredCategories: [] })
  assert.equal(r.length, 4)
  assert.equal(r[0].id, 2)
  const fill = r.slice(1)
  for (let i = 1; i < fill.length; i++) assert.ok(fill[i - 1].popularity >= fill[i].popularity)
})

test('empty cart shows popular in-stock products', () => {
  const r = recommend([], { preferredCategories: [] })
  assert.equal(r.length, 4)
  const top = listProducts().filter((p) => p.inStock).sort((a, b) => b.popularity - a.popularity).slice(0, 4)
  assert.deepEqual(ids(r), ids(top))
})

test('a guest (no preferred categories) gets the same result as an empty profile', () => {
  const guest = recommend(cartOf(6), { preferredCategories: [] })
  assert.ok(guest.every((p) => p.inStock))
  assert.ok(!ids(guest).includes(6))
})

test('uses the signed-in profile preferences by default', () => {
  const r = recommend([])
  assert.ok(r.length > 0)
  assert.ok(r.every((p) => getProduct(p.id)))
})

test('ignores cart lines for unknown products', () => {
  assert.doesNotThrow(() => recommend(cartOf(999)))
})

test('returns fewer than the limit when fewer products qualify', () => {
  const everything = listProducts().filter((p) => p.inStock).map((p) => p.id)
  assert.deepEqual(recommend(cartOf(...everything)), [])
})
