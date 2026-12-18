import test from 'node:test'
import assert from 'node:assert/strict'
import { rankProducts, popularityOf, recommend } from './recommendation.js'
import { orderLinesFor } from './orders.js'
import { listProducts } from '../catalog/index.js'
import { loadCart, addToCart } from '../cart/index.js'

const products = [
  { id: 1, category: 'A' },
  { id: 2, category: 'A' },
  { id: 3, category: 'B' },
  { id: 4, category: 'B' },
  { id: 5, category: 'C' },
  { id: 6, category: 'C' },
]
const ids = (list) => list.map((p) => p.id)
const rank = (o) => rankProducts({ products, cart: [], history: [], popularity: new Map(), ...o })

test('popularityOf sums quantities per product', () => {
  const pop = popularityOf([{ productId: 1, qty: 2 }, { productId: 1, qty: 3 }, { productId: 2, qty: 1 }])
  assert.equal(pop.get(1), 5)
  assert.equal(pop.get(2), 1)
  assert.equal(pop.get(3), undefined)
})

test('items already in the cart are never recommended', () => {
  const result = rank({ cart: [{ productId: 1, qty: 1 }, { productId: 3, qty: 2 }], limit: 10 })
  assert.deepEqual(ids(result).sort(), [2, 4, 5, 6])
})

test('a product in a cart category outranks one from a past-order category', () => {
  const result = rank({
    cart: [{ productId: 1, qty: 1 }], // category A -> product 2 scores 2
    history: [{ productId: 3, qty: 1 }], // category B -> products 4 scores 1 (3 scores 1 too)
    limit: 3,
  })
  assert.deepEqual(ids(result), [2, 3, 4])
})

test('cart category and history together add up', () => {
  const result = rank({
    cart: [{ productId: 1, qty: 1 }],
    history: [{ productId: 2, qty: 1 }], // product 2: 2 + 1; product 4: 0
    limit: 1,
  })
  assert.deepEqual(ids(result), [2])
})

test('a past-order item or category scores one point', () => {
  const result = rank({ history: [{ productId: 5, qty: 1 }], limit: 2 })
  assert.deepEqual(ids(result), [5, 6])
})

test('ties break by popularity, then by product id', () => {
  const popularity = new Map([[4, 9], [3, 1]])
  assert.deepEqual(ids(rank({ popularity, limit: 3 })), [4, 3, 1])
  assert.deepEqual(ids(rank({ limit: 3 })), [1, 2, 3])
})

test('with an empty cart and empty history the most popular products are shown', () => {
  const popularity = new Map([[6, 10], [2, 7], [5, 3]])
  assert.deepEqual(ids(rank({ popularity })), [6, 2, 5])
})

test('fewer scored products than the limit are filled with popular ones not in the cart', () => {
  const popularity = new Map([[6, 10], [5, 4]])
  const result = rank({ cart: [{ productId: 3, qty: 1 }], popularity, limit: 3 })
  // 4 scores (same category as the cart); 6 and 5 fill by popularity
  assert.deepEqual(ids(result), [4, 6, 5])
})

test('the limit caps the result, and defaults to 3', () => {
  assert.equal(rank({ limit: 2 }).length, 2)
  assert.equal(rank({}).length, 3)
  assert.equal(rank({ limit: 0 }).length, 0)
})

test('results are deterministic', () => {
  const args = { cart: [{ productId: 1, qty: 1 }], history: [{ productId: 4, qty: 1 }], popularity: new Map([[6, 2]]) }
  assert.deepEqual(ids(rank(args)), ids(rank(args)))
})

test('the seed cart gets 3 catalog products, none in the cart', () => {
  const cart = loadCart()
  const result = recommend(cart)
  const catalogIds = listProducts().map((p) => p.id)
  assert.equal(result.length, 3)
  for (const p of result) {
    assert.ok(catalogIds.includes(p.id))
    assert.ok(!cart.some((l) => l.productId === p.id))
  }
})

test('the seed user has past orders and no more than product ids and quantities in them', () => {
  const lines = orderLinesFor('u_1')
  assert.ok(lines.length > 0)
  for (const line of lines) assert.deepEqual(Object.keys(line).sort(), ['productId', 'qty'])
})

test('adding a recommended item removes it from the list', () => {
  const cart = loadCart()
  const [first] = recommend(cart)
  const next = addToCart(cart, first.id)
  assert.ok(!recommend(next).some((p) => p.id === first.id))
  assert.equal(recommend(next).length, 3)
})

test('an empty cart still gets 3 recommendations', () => {
  assert.equal(recommend([]).length, 3)
})
