import test from 'node:test'
import assert from 'node:assert/strict'
import { recommendFor } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'
import { loadCart, addToCart } from '../cart/index.js'

const ids = (list) => list.map((p) => p.id)

test('the seed cart gets 6 recommendations', () => {
  assert.equal(recommendFor(loadCart()).length, 6)
})

test('never recommends a product that is already in the cart', () => {
  const cart = [{ productId: 6, qty: 1 }, { productId: 5, qty: 2 }, { productId: 3, qty: 1 }]
  const out = ids(recommendFor(cart, 16))
  for (const l of cart) assert.ok(!out.includes(l.productId))
  assert.equal(new Set(out).size, out.length)
})

test('products sharing a category with the cart come before popular filler', () => {
  // Mug (Drinkware) and Notebook (Stationery): the other Drinkware and Stationery items lead.
  const out = recommendFor(loadCart())
  assert.deepEqual(ids(out).slice(0, 2), [2, 15])
  assert.ok(out.slice(0, 2).every((p) => ['Drinkware', 'Stationery'].includes(p.category)))
})

test('categories with more cart lines rank first, catalog order within a category', () => {
  // Two Home lines and one Audio line: Home first, then Audio.
  const cart = [{ productId: 3, qty: 1 }, { productId: 4, qty: 1 }, { productId: 13, qty: 1 }]
  const out = recommendFor(cart)
  assert.deepEqual(ids(out).slice(0, 2), [16, 11])
})

test('an empty cart shows the popular items', () => {
  const out = recommendFor([])
  assert.equal(out.length, 6)
  assert.deepEqual(ids(out), [3, 1, 11, 2, 14, 8])
})

test('fills with popular items when fewer than the limit match', () => {
  const cart = [{ productId: 10, qty: 1 }] // Accessories: nothing else in that category
  const out = recommendFor(cart)
  assert.equal(out.length, 6)
  assert.deepEqual(ids(out), [3, 1, 11, 2, 14, 8])
})

test('respects the limit and never exceeds the catalog size', () => {
  assert.equal(recommendFor([], 3).length, 3)
  assert.equal(recommendFor([], 0).length, 0)
  assert.equal(recommendFor([], 100).length, listProducts().length)
})

test('updates as the cart changes', () => {
  const cart = loadCart()
  const before = ids(recommendFor(cart))
  const next = addToCart(cart, before[0])
  const after = ids(recommendFor(next))
  assert.ok(!after.includes(before[0]))
  assert.equal(after.length, 6)
})

test('ignores cart lines for unknown products', () => {
  assert.equal(recommendFor([{ productId: 999, qty: 1 }]).length, 6)
  assert.ok(getProduct(3))
})
