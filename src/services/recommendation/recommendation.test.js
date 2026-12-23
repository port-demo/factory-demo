import test from 'node:test'
import assert from 'node:assert/strict'
import { recommendFor, MAX_RECOMMENDATIONS } from './index.js'
import { recommend } from './recommendation.js'
import { seedOrders } from './orders.js'
import { getProduct } from '../catalog/index.js'
import { loadCart, addToCart } from '../cart/index.js'

const ids = (products) => products.map((p) => p.id)
const category = (id) => getProduct(id).category

test('the signed-in user gets at most 3 recommendations', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.ok(recommendFor(loadCart()).length <= MAX_RECOMMENDATIONS)
  assert.equal(recommendFor([]).length, MAX_RECOMMENDATIONS)
})

test('no recommended product is already in the cart', () => {
  const cart = loadCart()
  for (const c of [cart, [], addToCart(cart, 2), addToCart(addToCart(cart, 2), 15)]) {
    const inCart = c.map((l) => l.productId)
    assert.deepEqual(ids(recommendFor(c)).filter((id) => inCart.includes(id)), [])
  }
})

test('a Drinkware cart and a Stationery order history get Drinkware and Stationery suggestions', () => {
  const cart = [{ productId: 6, qty: 1 }] // Ceramic Mug
  const orders = { u_x: [{ date: '2025-01-01', productIds: [5] }] } // Notebook 3-Pack
  const recs = recommend(cart, 'u_x', orders)
  const cats = recs.map((p) => p.category)
  assert.ok(cats.includes('Drinkware'))
  assert.ok(cats.includes('Stationery'))
})

test('cart contents outrank past orders', () => {
  const cart = [{ productId: 6, qty: 1 }] // Drinkware, weight 3
  const orders = { u_x: [{ date: '2025-01-01', productIds: [5] }] } // Stationery, weight 1
  const recs = recommend(cart, 'u_x', orders)
  assert.equal(recs[0].id, 2) // Steel Water Bottle first
  assert.equal(recs[1].id, 5) // then Stationery (score 1), lowest id first: a past order is not excluded unless it is in the cart
})

test('the signed-in user with the seed cart gets bottle, stickers and a lamp', () => {
  assert.deepEqual(ids(recommendFor(loadCart())), [15, 2, 4])
})

test('ties on score are broken by product id', () => {
  const cart = [{ productId: 1, qty: 1 }] // Bags: no other Bags product, so only padding applies
  const recs = recommend(cart, 'u_x', {})
  assert.deepEqual(ids(recs), [2, 3, 4]) // nobody ordered anything: lowest ids
  const home = recommend([{ productId: 4, qty: 1 }], 'u_x', {}) // Home: 13 and 16 tie
  assert.deepEqual(ids(home).slice(0, 2), [13, 16])
})

test('a new user with an empty cart sees the most ordered products', () => {
  const recs = recommend([], 'u_new', seedOrders)
  // seed orders: Notebook 3 times, Earbuds 2 times, then every product ordered once, lowest id first
  assert.deepEqual(ids(recs), [5, 3, 2])
})

test('padding fills the rest with popular products that are not in the cart', () => {
  const cart = [{ productId: 1, qty: 1 }, { productId: 5, qty: 1 }] // Bags has no other product; Stationery has 15
  const recs = recommend(cart, 'u_new', seedOrders)
  assert.equal(recs[0].id, 15) // the one category match
  assert.deepEqual(ids(recs).slice(1), [3, 2]) // then popular, skipping Notebook (in the cart)
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
})

test('padding never repeats a matched product', () => {
  const recs = recommend([{ productId: 6, qty: 1 }], 'u_new', seedOrders)
  assert.equal(new Set(ids(recs)).size, recs.length)
})

test('recommend ignores a past-order product that is not in the catalog', () => {
  const orders = { u_x: [{ date: '2025-01-01', productIds: [999] }] }
  assert.deepEqual(ids(recommend([], 'u_x', orders)), ids(recommend([], 'u_x', {})))
})

test('seed orders hold only dates and product ids', () => {
  for (const orders of Object.values(seedOrders)) {
    for (const order of orders) {
      assert.deepEqual(Object.keys(order).sort(), ['date', 'productIds'])
      assert.match(order.date, /^\d{4}-\d{2}-\d{2}$/)
      assert.ok(order.productIds.every((id) => Number.isInteger(id) && category(id)))
    }
  }
})
