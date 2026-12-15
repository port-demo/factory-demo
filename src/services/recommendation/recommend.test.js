import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, TOP_SELLERS } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const SEED_CART = [{ productId: 6, qty: 1 }, { productId: 5, qty: 2 }]
const ids = (list) => list.map((p) => p.id)

test('seed cart: Drinkware and Stationery come first and cart items are excluded', () => {
  const recs = recommend(SEED_CART)
  assert.deepEqual(ids(recs).slice(0, 2), [2, 15])
  assert.ok(!ids(recs).includes(6) && !ids(recs).includes(5))
})

test('fills the rest with top sellers in rank order', () => {
  assert.deepEqual(ids(recommend(SEED_CART)), [2, 15, 3, 14])
})

test('never more than 4 items and never a repeat', () => {
  for (const cart of [[], SEED_CART, [{ productId: 4, qty: 1 }]]) {
    const recs = ids(recommend(cart))
    assert.ok(recs.length <= 4)
    assert.equal(new Set(recs).size, recs.length)
  }
})

test('respects a custom limit', () => {
  assert.equal(recommend([], 2).length, 2)
  assert.equal(recommend([], 0).length, 0)
})

test('empty cart shows the top sellers', () => {
  assert.deepEqual(ids(recommend([])), TOP_SELLERS.slice(0, 4))
})

test('adding a product removes it; removing it makes it recommendable again', () => {
  assert.ok(ids(recommend(SEED_CART)).includes(2))
  assert.ok(!ids(recommend([...SEED_CART, { productId: 2, qty: 1 }])).includes(2))
  assert.ok(ids(recommend([{ productId: 5, qty: 2 }])).includes(6))
})

test('same-category products rank above top sellers', () => {
  const recs = recommend([{ productId: 4, qty: 1 }]) // Home
  assert.deepEqual(ids(recs).slice(0, 2), [16, 13])
  assert.ok(ids(recs).slice(0, 2).every((id) => getProduct(id).category === 'Home'))
  assert.notEqual(getProduct(ids(recs)[2]).category, 'Home') // only two Home products are left, the rest are top sellers
})

test('unknown products in the cart are skipped', () => {
  assert.deepEqual(ids(recommend([{ productId: 999, qty: 1 }])), TOP_SELLERS.slice(0, 4))
})

test('returns nothing when every product is in the cart', () => {
  const full = listProducts().map((p) => ({ productId: p.id, qty: 1 }))
  assert.deepEqual(recommend(full), [])
})

test('the top-seller ranking lists each product once', () => {
  assert.deepEqual([...TOP_SELLERS].sort((a, b) => a - b), ids(listProducts()).sort((a, b) => a - b))
})
