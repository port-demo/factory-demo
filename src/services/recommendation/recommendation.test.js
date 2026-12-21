import test from 'node:test'
import assert from 'node:assert/strict'
import { recommendForCart } from './index.js'

const ids = (cart, limit) => recommendForCart(cart, limit).map((p) => p.id)

test('recommends products from the categories in the cart, none already in the cart', () => {
  // Ceramic Mug (Drinkware) and Notebook 3-Pack (Stationery)
  const result = ids([{ productId: 6, qty: 1 }, { productId: 5, qty: 2 }])
  assert.deepEqual(result, [15, 2])
  assert.ok(!result.includes(5) && !result.includes(6))
})

test('orders categories by cart units, then lowest product id', () => {
  // Home x3 beats Audio x1; within a category lowest id first
  assert.deepEqual(ids([{ productId: 4, qty: 3 }, { productId: 3, qty: 1 }]), [13, 16, 11])
  // equal units: lowest id first across categories
  assert.deepEqual(ids([{ productId: 6, qty: 1 }, { productId: 5, qty: 1 }]), [2, 15])
})

test('never returns more than the limit (default 4)', () => {
  const cart = [{ productId: 4, qty: 1 }, { productId: 7, qty: 1 }, { productId: 3, qty: 1 }]
  assert.equal(recommendForCart(cart).length, 4)
  assert.equal(recommendForCart(cart, 2).length, 2)
  assert.deepEqual(ids(cart, 0), [])
})

test('returns fewer when fewer match', () => {
  assert.equal(recommendForCart([{ productId: 1, qty: 1 }]).length, 0) // only Bags product
  assert.equal(recommendForCart([{ productId: 6, qty: 1 }]).length, 1)
})

test('an empty or missing cart has no recommendations', () => {
  assert.deepEqual(recommendForCart([]), [])
  assert.deepEqual(recommendForCart(undefined), [])
})

test('unknown product ids are ignored', () => {
  assert.deepEqual(recommendForCart([{ productId: 999, qty: 2 }]), [])
  assert.deepEqual(ids([{ productId: 999, qty: 5 }, { productId: 6, qty: 1 }]), [2])
})

test('adding a recommended product removes it from the next result', () => {
  const before = ids([{ productId: 6, qty: 1 }])
  const after = ids([{ productId: 6, qty: 1 }, { productId: before[0], qty: 1 }])
  assert.ok(!after.includes(before[0]))
})
