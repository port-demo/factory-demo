import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const line = (productId, qty = 1) => ({ productId, qty })
const ids = (cart) => recommend(cart).map((p) => p.id)
const popular = (list) => [...list].sort((a, b) => a.popularity - b.popularity)

test('popularity ranks are unique, so the order is stable', () => {
  const ranks = listProducts().map((p) => p.popularity)
  assert.ok(ranks.every(Number.isInteger))
  assert.equal(new Set(ranks).size, ranks.length)
})

test('an empty cart gets the most popular products', () => {
  const expected = popular(listProducts()).slice(0, MAX_RECOMMENDATIONS).map((p) => p.id)
  assert.deepEqual(ids([]), expected)
})

test('products in the same category as a cart item come first', () => {
  // Ceramic Mug (Drinkware): Steel Water Bottle is the only other Drinkware product.
  const result = recommend([line(6)])
  assert.equal(result[0].id, 2)
  assert.equal(getProduct(6).category, result[0].category)
})

test('same-category matches are ordered by popularity', () => {
  // Desk Lamp (Home): Plant Pot (rank 15) and Throw Blanket (rank 14) are the other Home products.
  const result = ids([line(4)])
  assert.deepEqual(result.slice(0, 2), [16, 13])
})

test('items in the cart are never recommended', () => {
  const cart = [line(6), line(2), line(3), line(11)]
  const inCart = new Set(cart.map((l) => l.productId))
  assert.ok(recommend(cart).every((p) => !inCart.has(p.id)))
})

test('fills with popular products when there are too few category matches', () => {
  // Mug (Drinkware) has one match (bottle); the other two come from the most popular remaining products.
  const cart = [line(6)]
  const rest = popular(listProducts().filter((p) => p.id !== 6 && p.category !== 'Drinkware'))
  assert.deepEqual(ids(cart), [2, rest[0].id, rest[1].id])
})

test('never more than the limit, even with many matches', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.equal(recommend([line(4)]).length, 3)
  assert.equal(recommend([line(1)]).length, 3)
})

test('returns fewer when almost everything is in the cart, and nothing when all is', () => {
  const all = listProducts().map((p) => line(p.id))
  assert.deepEqual(recommend(all), [])
  assert.equal(recommend(all.slice(1)).length, 1)
})

test('quantity does not matter and the cart is not changed', () => {
  const cart = [line(6, 5)]
  const copy = structuredClone(cart)
  assert.deepEqual(ids(cart), ids([line(6, 1)]))
  assert.deepEqual(cart, copy)
})
