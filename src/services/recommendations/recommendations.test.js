import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, DEFAULT_LIMIT } from './index.js'
import { loadCart, addToCart, setQty } from '../cart/index.js'

const ids = (cart, limit) => recommend(cart, limit).map((p) => p.id)

test('an empty cart gets no recommendations', () => {
  assert.deepEqual(recommend([]), [])
})

test('the default limit is 3', () => {
  assert.equal(DEFAULT_LIMIT, 3)
  // Home, Audio and Tech together leave 4 candidates; only 3 are returned
  const cart = [{ productId: 4, qty: 1 }, { productId: 3, qty: 1 }, { productId: 9, qty: 1 }]
  assert.equal(ids(cart, 10).length, 4)
  assert.equal(recommend(cart).length, DEFAULT_LIMIT)
})

test('suggests products from the cart categories, never ones already in the cart', () => {
  // Drinkware: Steel Water Bottle (2) and Ceramic Mug (6)
  assert.deepEqual(ids([{ productId: 6, qty: 1 }]), [2])
  assert.deepEqual(ids([{ productId: 6, qty: 1 }, { productId: 2, qty: 1 }]), [])
})

test('the seeded cart (mug and notebooks) gets a bottle and a sticker pack', () => {
  // Stationery has qty 2 so it ranks above Drinkware (qty 1)
  assert.deepEqual(ids(loadCart()), [15, 2])
})

test('most-represented category comes first', () => {
  const cart = [{ productId: 6, qty: 1 }, { productId: 5, qty: 3 }]
  assert.deepEqual(ids(cart), [15, 2])
  const flipped = [{ productId: 6, qty: 4 }, { productId: 5, qty: 1 }]
  assert.deepEqual(ids(flipped), [2, 15])
})

test('within a category, catalog order; the limit cuts the list', () => {
  // Home: Desk Lamp (4), Plant Pot (13), Throw Blanket (16)
  const cart = [{ productId: 4, qty: 1 }]
  assert.deepEqual(ids(cart), [13, 16])
  assert.deepEqual(ids(cart, 1), [13])
  assert.deepEqual(ids(cart, 0), [])
})

test('caps at 3 when there are more candidates', () => {
  // Tech/Audio/Home/Stationery... a cart spanning several categories
  const cart = [{ productId: 3, qty: 1 }, { productId: 4, qty: 1 }, { productId: 9, qty: 1 }]
  const result = ids(cart)
  assert.equal(result.length, 3)
  assert.equal(new Set(result).size, 3)
})

test('ties between categories go to catalog order', () => {
  // Bags (1) and Drinkware (2), one each: Bags comes first in the catalog; Bags has no other product
  assert.deepEqual(ids([{ productId: 6, qty: 1 }, { productId: 1, qty: 1 }]), [2])
  // Audio (3) and Home (4) one each: Audio first
  assert.deepEqual(ids([{ productId: 4, qty: 1 }, { productId: 3, qty: 1 }]), [11, 13, 16])
})

test('fewer than 3 candidates gives fewer, none gives an empty list', () => {
  assert.equal(ids([{ productId: 6, qty: 1 }]).length, 1)
  assert.deepEqual(ids([{ productId: 1, qty: 1 }]), [])
})

test('ignores unknown product ids', () => {
  assert.deepEqual(recommend([{ productId: 999, qty: 5 }]), [])
})

test('the list follows cart changes', () => {
  let cart = loadCart()
  assert.deepEqual(ids(cart), [15, 2])
  cart = addToCart(cart, 15)
  assert.deepEqual(ids(cart), [2])
  cart = setQty(cart, 5, 0)
  cart = setQty(cart, 15, 0)
  assert.deepEqual(ids(cart), [2])
  cart = setQty(cart, 6, 0)
  assert.deepEqual(ids(cart), [])
})

test('does not change the cart passed in', () => {
  const cart = loadCart()
  const copy = structuredClone(cart)
  recommend(cart)
  assert.deepEqual(cart, copy)
})
