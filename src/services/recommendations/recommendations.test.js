import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend } from './recommendations.js'
import { getRecommendations } from './index.js'
import { loadCart, addToCart } from '../cart/index.js'
import { listProducts } from '../catalog/index.js'

const products = [
  { id: 1, category: 'A' },
  { id: 2, category: 'A' },
  { id: 3, category: 'B' },
  { id: 4, category: 'B' },
  { id: 5, category: 'C' },
  { id: 6, category: 'C' },
]
const orders = [
  { id: 'o1', userId: 'me', items: [1] },
  { id: 'o2', userId: 'x', items: [5, 6] },
  { id: 'o3', userId: 'x', items: [6, 3] },
  { id: 'o4', userId: 'x', items: [6] },
]
const ids = (list) => list.map((p) => p.id)
const run = (over) => ids(recommend({ products, orders, userId: 'me', cart: [{ productId: 3, qty: 1 }], ...over }))

test('past purchases and cart contents both raise a category', () => {
  const mine = (items) => [{ id: 'm', userId: 'me', items }]
  // No co-purchases. Cart item 3 raises B (weight 2), the past purchase of 1 raises A (weight 1).
  assert.deepEqual(run({ orders: mine([1]), limit: 3 }), [4, 1, 2])
  // The same cart, but the user once bought 6: C (weight 1) now outranks the untouched A. 6 leads 5 because it is more popular.
  assert.deepEqual(run({ orders: mine([6]), limit: 3 }), [4, 6, 5])
})

test('products bought together with a cart item rank higher', () => {
  const cart = [{ productId: 5, qty: 1 }]
  // 6 shares a category with the cart item 5 and was ordered together with it.
  assert.equal(run({ cart })[0], 6)
  // 6 was also ordered together with the cart item 3, so it leads even though its category is untouched.
  assert.deepEqual(run({ limit: 3 }), [6, 4, 1])
})

test('products already in the cart are never recommended', () => {
  const cart = [{ productId: 2, qty: 1 }, { productId: 4, qty: 3 }]
  assert.deepEqual(run({ cart, limit: 10 }).filter((id) => id === 2 || id === 4), [])
})

test('the limit caps the result and defaults to 4', () => {
  assert.equal(run({ limit: 1 }).length, 1)
  assert.equal(recommend({ products, orders, userId: 'me', cart: [] }).length, 4)
})

test('fewer matches than the limit are filled with popular products', () => {
  const all = run({ limit: 10 })
  assert.equal(all.length, 5)
  assert.equal(new Set(all).size, 5)
})

test('a user without history gets popular products, ordered by frequency', () => {
  // 6 appears 3 times, then 1 and 5 once (ties go to the lower id). The cart item 3 is excluded.
  assert.deepEqual(run({ userId: 'new', limit: 3 }), [6, 1, 5])
})

test('an empty cart gives popular products even with history', () => {
  assert.deepEqual(run({ cart: [], limit: 3 }), [6, 1, 3])
})

test('with no orders at all, products are returned in id order', () => {
  assert.deepEqual(ids(recommend({ products, orders: [], userId: 'me', cart: [], limit: 3 })), [1, 2, 3])
})

test('the service uses the signed-in user and the real catalog', () => {
  const cart = loadCart()
  const recs = getRecommendations(undefined, cart)
  assert.equal(recs.length, 4)
  const inCart = new Set(cart.map((l) => l.productId))
  assert.ok(recs.every((p) => !inCart.has(p.id) && listProducts().includes(p)))
})

test('recommendations change when the cart changes', () => {
  const before = ids(getRecommendations('u_1', loadCart()))
  const cart = addToCart(addToCart(loadCart(), before[0]), before[1])
  const after = ids(getRecommendations('u_1', cart))
  assert.ok(!after.includes(before[0]) && !after.includes(before[1]))
  assert.notDeepEqual(after, before)
})
