import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend } from './index.js'
import { listProducts } from '../catalog/index.js'

const line = (productId, qty = 1) => ({ productId, qty })
const ids = (cart, limit) => recommend(cart, limit).map((p) => p.id)

test('same-category items are ranked first', () => {
  // Ceramic Mug (6) is Drinkware: the Steel Water Bottle (2) is the only other Drinkware item.
  assert.equal(ids([line(6)])[0], 2)
  // Two Home items in the cart: the remaining Home item (Plant Pot 13 / Throw Blanket 16 / Desk Lamp 4) leads.
  const out = recommend([line(4)])
  assert.deepEqual(out.slice(0, 2).map((p) => p.category), ['Home', 'Home'])
})

test('never recommends a product already in the cart', () => {
  const cart = [line(6), line(2), line(3)]
  for (const id of ids(cart, 100)) assert.ok(![6, 2, 3].includes(id))
})

test('empty cart returns the popular items in fixed order', () => {
  assert.deepEqual(ids([]), [3, 6, 14])
})

test('popular items fill the slots left after same-category items', () => {
  // Drinkware has one other item (2); the other two slots are popular items, skipping those in the cart.
  assert.deepEqual(ids([line(6)]), [2, 3, 14])
})

test('unknown product ids are ignored', () => {
  assert.deepEqual(ids([line(9999)]), ids([]))
  assert.deepEqual(ids([line(9999), line(6)]), ids([line(6)]))
})

test('limit caps the result and defaults to 3', () => {
  assert.equal(recommend([]).length, 3)
  assert.equal(recommend([], 1).length, 1)
  assert.equal(recommend([], 0).length, 0)
})

test('shows what is available when fewer candidates exist, and none when the cart has everything', () => {
  const all = listProducts().map((p) => line(p.id))
  assert.deepEqual(recommend(all), [])
  const almost = all.slice(1)
  assert.deepEqual(ids(almost), [all[0].productId])
})

test('result is stable and does not change the cart', () => {
  const cart = [line(6)]
  const copy = structuredClone(cart)
  assert.deepEqual(ids(cart), ids(cart))
  assert.deepEqual(cart, copy)
})
