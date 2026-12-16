import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend } from './index.js'
import { getProduct, listProducts } from '../catalog/index.js'

const line = (productId) => ({ productId, qty: 1 })
const NONE = { categories: [] }

test('a cart with an Audio item recommends other Audio items first', () => {
  const recs = recommend([line(3)], NONE) // Wireless Earbuds
  assert.equal(recs[0].category, 'Audio')
  assert.equal(recs[0].name, 'Bluetooth Speaker')
  assert.ok(!recs.slice(1).some((p) => p.category === 'Audio'))
})

test('a preferred category raises a product above unrelated ones', () => {
  const cart = [line(3)]
  const without = recommend(cart, NONE)
  const withPref = recommend(cart, { categories: ['Fitness'] })
  assert.ok(!without.some((p) => p.category === 'Fitness'))
  assert.equal(withPref[1].category, 'Fitness')
})

test('a cart category outranks a preferred category', () => {
  const recs = recommend([line(3)], { categories: ['Home'] })
  assert.equal(recs[0].category, 'Audio')
  assert.equal(recs[1].category, 'Home')
})

test('items already in the cart are never recommended', () => {
  const cart = listProducts().slice(0, 10).map((p) => line(p.id))
  const ids = new Set(cart.map((l) => l.productId))
  const recs = recommend(cart, { categories: ['Audio'] })
  assert.ok(recs.length > 0)
  for (const p of recs) assert.ok(!ids.has(p.id), `${p.name} is in the cart`)
})

test('an empty cart shows the 4 newest products, whatever the preferences', () => {
  const newest = [...listProducts()].sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.id - a.id).slice(0, 4).map((p) => p.id)
  assert.deepEqual(recommend([], NONE).map((p) => p.id), newest)
  assert.deepEqual(recommend([], { categories: ['Audio'] }).map((p) => p.id), newest)
})

test('with no preferences saved, only cart categories count', () => {
  const recs = recommend([line(6)], undefined) // Ceramic Mug, default preferences
  assert.equal(recs[0].category, 'Drinkware')
  assert.deepEqual(recommend([line(6)], NONE).map((p) => p.id), recommend([line(6)], null).map((p) => p.id))
})

test('when nothing else scores, the newest products fill the list', () => {
  const recs = recommend([line(6)], NONE) // Ceramic Mug: only the water bottle shares its category
  assert.equal(recs[0].category, 'Drinkware')
  const newestOthers = listProducts().filter((p) => p.category !== 'Drinkware').sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 3)
  assert.deepEqual(recs.slice(1).map((p) => p.id), newestOthers.map((p) => p.id))
})

test('shows at most the limit, and fewer when the catalog runs out', () => {
  assert.equal(recommend([line(1)], NONE).length, 4)
  assert.equal(recommend([line(1)], NONE, 2).length, 2)
  const all = listProducts().map((p) => line(p.id))
  assert.equal(recommend(all, NONE).length, 0)
  const almost = all.slice(1)
  assert.equal(recommend(almost, NONE).length, 1)
})

test('does not change the cart or the catalog', () => {
  const cart = [line(3)]
  const before = JSON.stringify([cart, listProducts()])
  recommend(cart, { categories: ['Home'] })
  assert.equal(JSON.stringify([cart, listProducts()]), before)
  assert.ok(getProduct(3))
})
