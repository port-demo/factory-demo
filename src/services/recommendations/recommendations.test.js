import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, FEATURED_IDS, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts } from '../catalog/index.js'

const ids = (cart) => recommend(cart).map((p) => p.id)
const line = (productId, qty = 1) => ({ productId, qty })

test('an empty cart gets exactly the featured products', () => {
  assert.deepEqual(ids([]), FEATURED_IDS)
  assert.equal(FEATURED_IDS.length, MAX_RECOMMENDATIONS)
})

test('with no cart argument it behaves like an empty cart', () => {
  assert.deepEqual(ids(), FEATURED_IDS)
})

test('recommends products from the same category, not the one in the cart', () => {
  // Ceramic Mug (6, Drinkware) -> Steel Water Bottle (2) is the only other Drinkware product
  assert.equal(ids([line(6)])[0], 2)
  assert.ok(!ids([line(6)]).includes(6))
})

test('orders by how many cart items share the category, then by product id', () => {
  // Home has 3 products (4, 13, 16), Stationery has 2 (5, 15).
  // Desk Lamp x2 (Home) outweighs one Notebook (Stationery).
  assert.deepEqual(ids([line(4, 2), line(5, 1)]), [13, 16, 15])
  // Notebook x3 outweighs one Desk Lamp: Stationery first.
  assert.deepEqual(ids([line(4, 1), line(5, 3)]), [15, 13, 16])
})

test('never includes a product that is already in the cart', () => {
  const cart = [line(6), line(5, 2), line(2), line(15)]
  const picked = ids(cart)
  for (const l of cart) assert.ok(!picked.includes(l.productId))
})

test('fills up from the featured set when too few products match', () => {
  // Seed cart: Ceramic Mug, Notebook 3-Pack -> Sticker Pack (15), Steel Water Bottle (2), then featured Backpack (1)
  assert.deepEqual(ids([line(6, 1), line(5, 2)]), [15, 2, 1])
})

test('fill-up skips featured products already in the cart or already chosen', () => {
  // Backpack (1) is featured and in the cart: the fill-up moves on to the next featured product.
  assert.deepEqual(ids([line(6, 1), line(5, 2), line(1)]), [15, 2, 3])
  // Earbuds (3, Audio) are featured and also match by category with the speaker: not listed twice.
  assert.deepEqual(ids([line(11)]), [3, 1, 4])
})

test('never more than 3 recommendations, and no duplicates', () => {
  const everyProduct = listProducts().map((p) => line(p.id))
  for (const cart of [[], [line(4)], [line(4), line(5), line(6)], everyProduct.slice(0, 8)]) {
    const picked = ids(cart)
    assert.ok(picked.length <= MAX_RECOMMENDATIONS)
    assert.equal(new Set(picked).size, picked.length)
  }
})

test('returns nothing only when the whole catalog is already in the cart', () => {
  const everyProduct = listProducts().map((p) => line(p.id))
  assert.deepEqual(ids(everyProduct), [])
})

test('ignores cart lines for unknown products and does not change the cart', () => {
  const cart = [line(999), line(6)]
  const copy = structuredClone(cart)
  assert.equal(ids(cart)[0], 2)
  assert.deepEqual(cart, copy)
})
