import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { loadCart } from '../cart/index.js'
import { listProducts } from '../catalog/index.js'

const names = (cart) => recommend(cart).map((p) => p.name)

test('a mug suggests the steel water bottle, the same category', () => {
  assert.deepEqual(names([{ productId: 6, qty: 1 }]), ['Steel Water Bottle'])
})

test('the demo cart suggests the sticker pack and the water bottle', () => {
  assert.deepEqual(names(loadCart()).sort(), ['Steel Water Bottle', 'Sticker Pack'])
})

test('categories of the highest quantity come first', () => {
  // 2 notebooks (Stationery) outweigh 1 mug (Drinkware)
  assert.deepEqual(names(loadCart()), ['Sticker Pack', 'Steel Water Bottle'])
  assert.deepEqual(names([{ productId: 6, qty: 3 }, { productId: 5, qty: 1 }]), ['Steel Water Bottle', 'Sticker Pack'])
})

test('products already in the cart are never suggested', () => {
  const cart = [{ productId: 6, qty: 1 }, { productId: 2, qty: 1 }]
  assert.deepEqual(recommend(cart), [])
  for (const p of recommend(loadCart())) assert.ok(!loadCart().some((l) => l.productId === p.id))
})

test('at most 3 suggestions, in a stable order', () => {
  const cart = [{ productId: 4, qty: 1 }] // Home has Desk Lamp, Plant Pot, Throw Blanket
  assert.deepEqual(recommend(cart).map((p) => p.id), [13, 16])
  const all = listProducts().map((p) => ({ productId: p.id, qty: 1 })).slice(0, 1)
  assert.ok(recommend(all).length <= MAX_RECOMMENDATIONS)
  const big = [{ productId: 9, qty: 1 }, { productId: 3, qty: 1 }, { productId: 7, qty: 1 }]
  const result = recommend(big)
  assert.equal(result.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(result.map((p) => p.id), recommend(big).map((p) => p.id))
  assert.deepEqual(result.map((p) => p.id), [11, 12, 14])
})

test('an empty cart returns an empty list', () => {
  assert.deepEqual(recommend([]), [])
})

test('unknown product ids are ignored', () => {
  assert.deepEqual(recommend([{ productId: 999, qty: 2 }]), [])
  assert.deepEqual(names([{ productId: 999, qty: 5 }, { productId: 6, qty: 1 }]), ['Steel Water Bottle'])
})

test('the cart is not changed', () => {
  const cart = loadCart()
  const before = structuredClone(cart)
  recommend(cart)
  assert.deepEqual(cart, before)
})
