import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './recommendations.js'
import { getRecommendations } from './index.js'
import { loadCart } from '../cart/index.js'

const ids = (list) => list.map((p) => p.id)
const orders = {
  me: [
    { id: 'a', lines: [{ productId: 1, qty: 1 }, { productId: 2, qty: 1 }, { productId: 3, qty: 1 }] },
    { id: 'b', lines: [{ productId: 1, qty: 1 }, { productId: 2, qty: 1 }] },
    { id: 'c', lines: [{ productId: 8, qty: 1 }] },
  ],
  other: [{ id: 'd', lines: [{ productId: 9, qty: 5 }] }],
}

test('items bought together with a cart item rank first, most frequent first', () => {
  assert.deepEqual(ids(recommend([{ productId: 1, qty: 1 }], 'me', { orders })).slice(0, 2), [2, 3])
})

test('items already in the cart are never recommended', () => {
  const cart = [{ productId: 1, qty: 1 }, { productId: 2, qty: 3 }]
  const result = ids(recommend(cart, 'me', { orders, limit: 100 }))
  assert.equal(result.includes(1), false)
  assert.equal(result.includes(2), false)
  assert.equal(result[0], 3)
})

test('returns at most MAX_RECOMMENDATIONS (3) by default', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.equal(recommend([{ productId: 1, qty: 1 }], 'me', { orders }).length, 3)
})

test('category affinity breaks ties between products with no co-purchase', () => {
  // The user only ever ordered product 8 (Fitness); the cart item 4 never appeared in an order.
  const history = { me: [{ id: 'a', lines: [{ productId: 8, qty: 1 }] }] }
  assert.equal(recommend([{ productId: 4, qty: 1 }], 'me', { orders: history })[0].id, 8)
})

test('an empty cart with no history falls back to the most popular products', () => {
  const catalog = [
    { id: 1, name: 'A', category: 'X' },
    { id: 2, name: 'B', category: 'X' },
    { id: 3, name: 'C', category: 'Y' },
    { id: 4, name: 'D', category: 'Y' },
  ]
  const seed = { x: [{ id: 'o', lines: [{ productId: 4, qty: 3 }, { productId: 2, qty: 2 }, { productId: 3, qty: 2 }] }] }
  assert.deepEqual(ids(recommend([], 'new-user', { orders: seed, products: catalog })), [4, 2, 3])
})

test('fewer eligible products than the limit returns only those; none returns an empty list', () => {
  const two = [{ id: 1, name: 'A', category: 'X' }, { id: 2, name: 'B', category: 'X' }]
  assert.deepEqual(ids(recommend([{ productId: 1, qty: 1 }], 'me', { orders: {}, products: two })), [2])
  assert.deepEqual(recommend([{ productId: 1, qty: 1 }, { productId: 2, qty: 1 }], 'me', { orders: {}, products: two }), [])
})

test('ties break by product id, so the result is deterministic', () => {
  const result = ids(recommend([], 'nobody', { orders: {} }))
  assert.deepEqual(result, [1, 2, 3])
  assert.deepEqual(ids(recommend([], 'nobody', { orders: {} })), result)
})

test('with the seeded data, the signed-in user gets suggestions for the seed cart', () => {
  const cart = loadCart()
  const result = getRecommendations(cart)
  assert.equal(result.length, MAX_RECOMMENDATIONS)
  assert.equal(result.some((p) => cart.some((l) => l.productId === p.id)), false)
  assert.equal(result[0].id, 15) // Sticker Pack: bought with the notebooks and mug before
})

test('getRecommendations returns no list instead of throwing when the service fails', () => {
  assert.deepEqual(getRecommendations(null), [])
  assert.deepEqual(getRecommendations(undefined), [])
})
