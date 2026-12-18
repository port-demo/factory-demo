import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend as rank } from './recommend.js'
import { recommend, recordView, resetViews } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'
import { addToCart } from '../cart/index.js'

const line = (productId) => ({ productId, qty: 1 })
const ids = (list) => list.map((p) => p.id)
const products = listProducts()

test.beforeEach(() => resetViews())

test('empty cart and no views gives the 4 most popular items', () => {
  const popular = [...products].sort((a, b) => a.popularity - b.popularity).slice(0, 4)
  assert.deepEqual(ids(recommend([])), ids(popular))
})

test('never returns more than the limit, and never items in the cart', () => {
  const cart = [line(6), line(5), line(3)]
  const out = recommend(cart)
  assert.ok(out.length <= 4)
  assert.equal(recommend(cart, 2).length, 2)
  for (const p of out) assert.ok(!cart.some((l) => l.productId === p.id))
})

test('a Drinkware item in the cart ranks other Drinkware items first', () => {
  const out = recommend([line(6)]) // Ceramic Mug
  assert.equal(out[0].id, 2) // Steel Water Bottle
  assert.equal(out[0].category, 'Drinkware')
})

test('viewing items in a category raises that category', () => {
  const before = ids(recommend([]))
  assert.ok(!before.includes(4))
  recordView(4) // Desk Lamp, Home
  const out = recommend([])
  assert.ok(out.slice(0, 3).every((p) => p.category === 'Home'))
})

test('cart category outweighs viewed category', () => {
  recordView(4) // Home viewed
  const out = recommend([line(6)]) // Drinkware in cart
  assert.equal(out[0].category, 'Drinkware')
  assert.equal(out[1].category, 'Home')
})

test('ties are broken by popularity', () => {
  const out = rank({ cart: [], viewedIds: [], products, limit: 16 })
  const pops = out.map((p) => p.popularity)
  assert.deepEqual(pops, [...pops].sort((a, b) => a - b))
})

test('fills with popular items when few products score', () => {
  const out = recommend([line(1)]) // Bags: only one Bags item, so nothing else scores
  assert.equal(out.length, 4)
  assert.deepEqual(ids(out), ids([...products].filter((p) => p.id !== 1).sort((a, b) => a.popularity - b.popularity).slice(0, 4)))
})

test('adding a recommended item removes it from the list', () => {
  const cart = [line(6)]
  const first = recommend(cart)[0]
  const next = addToCart(cart, first.id)
  assert.ok(!ids(recommend(next)).includes(first.id))
})

test('recordView ignores unknown products and keeps one entry per product', () => {
  recordView(999)
  assert.deepEqual(ids(recommend([])), ids(rank({ cart: [], viewedIds: [], products, limit: 4 })))
  recordView(4)
  recordView(4)
  assert.equal(getProduct(4).category, 'Home')
})

test('every product has a unique popularity rank', () => {
  const ranks = products.map((p) => p.popularity)
  assert.equal(new Set(ranks).size, ranks.length)
  assert.ok(ranks.every(Number.isInteger))
})
