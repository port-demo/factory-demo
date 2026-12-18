import test from 'node:test'
import assert from 'node:assert/strict'
import { getRecommendations, MAX_RECOMMENDATIONS } from './index.js'
import { loadCart, addToCart, setQty } from '../cart/index.js'
import { getProduct } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)

test('an empty cart has no recommendations', () => {
  assert.deepEqual(getRecommendations([]), [])
})

test('recommends products from the categories of the cart items', () => {
  // Ceramic Mug (Drinkware) and Notebook 3-Pack (Stationery): Steel Water Bottle and Sticker Pack
  assert.deepEqual(ids(getRecommendations(loadCart())), [2, 15])
})

test('never recommends a product that is already in the cart', () => {
  const cart = [{ productId: 6, qty: 1 }, { productId: 2, qty: 1 }]
  assert.deepEqual(getRecommendations(cart), [])
})

test('returns at most 3 products, in catalog order, with no repeats', () => {
  // Home has Desk Lamp, Plant Pot and Throw Blanket; Audio adds Wireless Earbuds and Bluetooth Speaker
  const cart = [{ productId: 4, qty: 1 }, { productId: 3, qty: 1 }]
  const recs = getRecommendations(cart)
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.deepEqual(ids(recs), [11, 13, 16])
  assert.equal(new Set(ids(recs)).size, recs.length)
})

test('respects a custom limit', () => {
  assert.equal(getRecommendations([{ productId: 4, qty: 1 }], 1).length, 1)
})

test('every recommendation shares a category with a cart item', () => {
  const cart = [{ productId: 8, qty: 1 }, { productId: 12, qty: 2 }]
  const categories = cart.map((l) => getProduct(l.productId).category)
  for (const p of getRecommendations(cart)) assert.ok(categories.includes(p.category))
})

test('an unknown product id is ignored', () => {
  assert.deepEqual(getRecommendations([{ productId: 999, qty: 1 }]), [])
  assert.deepEqual(ids(getRecommendations([{ productId: 999, qty: 1 }, { productId: 6, qty: 1 }])), [2])
})

test('recalculates when the cart changes', () => {
  let cart = loadCart()
  assert.deepEqual(ids(getRecommendations(cart)), [2, 15])
  cart = addToCart(cart, 2)
  assert.deepEqual(ids(getRecommendations(cart)), [15])
  cart = setQty(cart, 5, 0)
  assert.deepEqual(getRecommendations(cart), [])
})
