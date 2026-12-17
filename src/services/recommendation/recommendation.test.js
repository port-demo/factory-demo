import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend } from './index.js'
import { listProducts } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)
const line = (productId, qty = 1) => ({ productId, qty })
const inStock = () => listProducts().filter((p) => p.inStock)

test('an empty cart gets the first 3 in-stock products', () => {
  assert.deepEqual(ids(recommend([])), ids(inStock().slice(0, 3)))
})

test('other products of a cart category rank first', () => {
  // Home: Desk Lamp (4), Plant Pot (13), Throw Blanket (16, out of stock)
  const picks = recommend([line(4)])
  assert.deepEqual(ids(picks).slice(0, 1), [13])
  const bags = recommend([line(1)])
  assert.equal(bags.length, 3) // Backpack is the only Bags item, so the rest is fallback
})

test('a category weighs its total quantity', () => {
  // Mug x1 (Drinkware) vs Notebook x3 (Stationery): Stationery wins its sibling the first slot
  const picks = recommend([line(6, 1), line(5, 3)])
  assert.equal(picks[0].id, 15) // Sticker Pack, Stationery
  assert.equal(picks[1].id, 2) // Steel Water Bottle, Drinkware
})

test('products already in the cart never appear', () => {
  const cart = [line(6), line(5, 2), line(2)]
  const picks = recommend(cart, 100)
  for (const l of cart) assert.ok(!ids(picks).includes(l.productId))
})

test('out-of-stock products never appear', () => {
  const picks = recommend([line(3)], 100) // Audio in cart, Bluetooth Speaker (11) is out of stock
  assert.ok(!ids(picks).includes(11))
  assert.ok(!ids(picks).includes(16))
  assert.ok(picks.every((p) => p.inStock))
})

test('never more than the limit, and no duplicates', () => {
  assert.equal(recommend([line(1)]).length, 3)
  assert.equal(recommend([line(1)], 5).length, 5)
  assert.equal(recommend([line(1)], 0).length, 0)
  const all = ids(recommend([line(1)], 100))
  assert.equal(new Set(all).size, all.length)
})

test('fills with fallback products when few candidates match the cart', () => {
  const picks = recommend([line(1)]) // no other Bags product
  assert.deepEqual(ids(picks), ids(inStock().filter((p) => p.id !== 1).slice(0, 3)))
})

test('returns nothing when every in-stock product is in the cart', () => {
  assert.deepEqual(recommend(inStock().map((p) => line(p.id))), [])
})

test('ignores unknown product ids and does not change the cart', () => {
  const cart = [line(999), line(6)]
  const copy = structuredClone(cart)
  assert.ok(!ids(recommend(cart)).includes(6))
  assert.deepEqual(cart, copy)
})
