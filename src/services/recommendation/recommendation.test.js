import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const line = (productId) => ({ productId, qty: 1 })
const ids = (list) => list.map((p) => p.id)

test('same-category products come first, never the ones in the cart', () => {
  // Steel Water Bottle (2) is Drinkware; Ceramic Mug (6) is the other in-stock Drinkware item.
  const result = recommend([line(2)])
  assert.equal(result[0].id, 6)
  assert.ok(!ids(result).includes(2))
})

test('a cart with a bag gets complementary items after other bags', () => {
  const result = recommend([line(1)])
  const categories = result.map((p) => p.category)
  assert.ok(categories.includes('Drinkware'))
  assert.ok(!ids(result).includes(1))
  // no other bag exists in the catalog, so the first item is a complementary category
  assert.ok(['Drinkware', 'Stationery'].includes(categories[0]))
})

test('same-category items are ranked before complementary ones', () => {
  // Audio cart: Wireless Earbuds (3) in cart, so Bluetooth Speaker (11, Audio) first, then Tech.
  const result = recommend([line(3)])
  assert.equal(result[0].id, 11)
  assert.equal(result[1].category, 'Tech')
})

test('an empty cart shows the most popular in-stock products', () => {
  const result = recommend([])
  assert.equal(result.length, MAX_RECOMMENDATIONS)
  const expected = listProducts().filter((p) => p.inStock).sort((a, b) => b.popularity - a.popularity).slice(0, 4)
  assert.deepEqual(ids(result), ids(expected))
})

test('out-of-stock products are never recommended', () => {
  const outOfStock = new Set(listProducts().filter((p) => !p.inStock).map((p) => p.id))
  assert.ok(outOfStock.size > 0)
  for (const cart of [[], [line(1)], [line(7)], [line(2), line(3), line(4)]]) {
    assert.ok(recommend(cart).every((p) => !outOfStock.has(p.id)))
  }
})

test('no more than 4 items, no duplicates, none already in the cart', () => {
  const cart = [line(1), line(2), line(3), line(5)]
  const result = recommend(cart)
  assert.ok(result.length <= MAX_RECOMMENDATIONS)
  assert.equal(new Set(ids(result)).size, result.length)
  for (const l of cart) assert.ok(!ids(result).includes(l.productId))
})

test('fewer matches are topped up with popular in-stock products', () => {
  const result = recommend([line(1)])
  assert.equal(result.length, MAX_RECOMMENDATIONS)
})

test('a cart holding almost everything returns only what is left', () => {
  const available = listProducts().filter((p) => p.inStock).map((p) => p.id)
  const result = recommend(available.slice(0, -1).map(line))
  assert.deepEqual(ids(result), available.slice(-1))
})

test('unknown products in the cart are ignored', () => {
  assert.deepEqual(ids(recommend([line(999)])), ids(recommend([])))
})

test('adding a suggestion removes it from the list', () => {
  const first = recommend([line(2)])
  const added = first[0].id
  assert.ok(!ids(recommend([line(2), line(added)])).includes(added))
  assert.ok(getProduct(added))
})
