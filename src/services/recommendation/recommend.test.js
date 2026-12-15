import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend } from './index.js'
import { listProducts } from '../catalog/index.js'

const ids = (products) => products.map((p) => p.id)
const byPopularity = (products) => [...products].sort((a, b) => a.popularity - b.popularity)
const all = listProducts()

test('catalog popularity ranks are unique numbers', () => {
  const ranks = all.map((p) => p.popularity)
  assert.ok(ranks.every(Number.isInteger))
  assert.equal(new Set(ranks).size, ranks.length)
})

test('a Drinkware cart gets 4 other products, Drinkware first, none already in the cart', () => {
  const cart = [{ productId: 6, qty: 1 }] // Ceramic Mug
  const result = recommend(cart)
  assert.equal(result.length, 4)
  assert.ok(!ids(result).includes(6))
  assert.equal(result[0].id, 2) // Steel Water Bottle, the only other Drinkware product
  assert.equal(result[0].category, 'Drinkware')
})

test('same-category products are ordered by popularity', () => {
  const result = recommend([{ productId: 4, qty: 1 }]) // Desk Lamp, Home
  const home = result.filter((p) => p.category === 'Home')
  assert.equal(home.length, 2)
  assert.deepEqual(ids(home), ids(byPopularity(home)))
  assert.deepEqual(ids(result.slice(0, 2)), ids(home))
})

test('an empty cart gets the 4 most popular products', () => {
  assert.deepEqual(ids(recommend([])), ids(byPopularity(all).slice(0, 4)))
})

test('products already in the cart are never recommended, whatever their quantity', () => {
  const cart = [{ productId: 3, qty: 5 }, { productId: 6, qty: 2 }]
  const result = recommend(cart, 100)
  assert.ok(!ids(result).includes(3))
  assert.ok(!ids(result).includes(6))
  assert.equal(result.length, all.length - 2)
})

test('a cart holding every product of its categories is filled up with popular products from other categories', () => {
  const cart = all.filter((p) => p.category === 'Drinkware').map((p) => ({ productId: p.id, qty: 1 }))
  const result = recommend(cart)
  const rest = byPopularity(all.filter((p) => p.category !== 'Drinkware'))
  assert.deepEqual(ids(result), ids(rest.slice(0, 4)))
})

test('fewer same-category products than the limit are topped up with popular ones', () => {
  const result = recommend([{ productId: 7, qty: 1 }]) // Running Socks, Apparel: one other Apparel product
  assert.equal(result.length, 4)
  assert.equal(result[0].category, 'Apparel')
  assert.ok(result.slice(1).every((p) => p.category !== 'Apparel'))
})

test('the limit is respected and defaults to 4', () => {
  assert.equal(recommend([], 2).length, 2)
  assert.equal(recommend([]).length, 4)
})

test('an unknown product in the cart is ignored', () => {
  assert.deepEqual(ids(recommend([{ productId: 999, qty: 1 }])), ids(recommend([])))
})

test('adding a recommendation to the cart removes it from the list', () => {
  const first = recommend([])[0]
  assert.ok(!ids(recommend([{ productId: first.id, qty: 1 }])).includes(first.id))
})
