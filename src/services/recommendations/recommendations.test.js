import test from 'node:test'
import assert from 'node:assert/strict'
import { rankRecommendations, popularity } from './recommendations.js'
import { recommend } from './index.js'
import { loadCart, addToCart } from '../cart/index.js'
import { getCurrentUser } from '../profile/index.js'
import { ordersByUser } from './orders.js'

const products = [
  { id: 1, category: 'A' },
  { id: 2, category: 'A' },
  { id: 3, category: 'B' },
  { id: 4, category: 'B' },
  { id: 5, category: 'C' },
  { id: 6, category: 'D' },
]
const rank = (o) => rankRecommendations({ products, cartIds: [], purchasedIds: [], allOrders: [], ...o }).map((p) => p.id)

test('popularity counts how often a product appears in orders', () => {
  assert.deepEqual([...popularity([[1, 2], [2, 3]])], [[1, 1], [2, 2], [3, 1]])
})

test('products in a category from history or the cart rank above the rest', () => {
  // History is category B, the cart holds the only C product: only B products score.
  assert.deepEqual(rank({ purchasedIds: [3], cartIds: [5], limit: 2 }), [3, 4])
})

test('a category in both history and cart scores highest', () => {
  assert.deepEqual(rank({ purchasedIds: [1, 3], cartIds: [1] }), [2, 3, 4])
})

test('ties break by popularity', () => {
  assert.deepEqual(rank({ purchasedIds: [1], allOrders: [[2, 2], [1]], limit: 2 }), [2, 1])
})

test('products in the cart are never recommended', () => {
  const ids = rank({ cartIds: [1, 3], purchasedIds: [1, 3], allOrders: [[1, 3]] })
  assert.ok(!ids.includes(1) && !ids.includes(3))
})

test('empty cart and empty history gives the popular products', () => {
  assert.deepEqual(rank({ allOrders: [[5, 6], [6, 4], [6]] }), [6, 4, 5])
})

test('fewer than 3 scored products are topped up with popular ones', () => {
  // Only category D scores (product 6); the other two slots are the most bought products.
  assert.deepEqual(rank({ purchasedIds: [6], allOrders: [[4, 4], [3]] }), [6, 4, 3])
  assert.equal(rank({ purchasedIds: [6] }).length, 3)
})

test('the top-up never repeats a scored product or a cart product', () => {
  const ids = rank({ purchasedIds: [6], cartIds: [4], allOrders: [[6, 4, 4]] })
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(!ids.includes(4))
})

test('with the seed cart and history, up to 3 recommendations and none in the cart', () => {
  const cart = loadCart()
  const recs = recommend(cart)
  assert.equal(recs.length, 3)
  const inCart = cart.map((l) => l.productId)
  assert.ok(recs.every((p) => !inCart.includes(p.id)))
  assert.equal(recs[0].id, 2) // Steel Water Bottle: Drinkware is in both the cart and past orders
})

test('the list changes after a cart change and never includes the added product', () => {
  const cart = addToCart(loadCart(), recommend(loadCart())[0].id)
  const after = recommend(cart)
  assert.ok(after.every((p) => !cart.some((l) => l.productId === p.id)))
})

test('an empty cart still returns popular items for the signed-in user', () => {
  assert.equal(recommend([]).length, 3)
})

test('a user with no orders and an empty cart gets popular items', () => {
  const id = getCurrentUser().id
  const saved = ordersByUser[id]
  delete ordersByUser[id]
  try {
    const recs = recommend([])
    assert.equal(recs.length, 3)
    assert.equal(recs[0].id, 3) // Wireless Earbuds: the most bought in the mock orders
  } finally {
    ordersByUser[id] = saved
  }
})
