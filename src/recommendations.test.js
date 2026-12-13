import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, RECOMMENDATION_LIMIT } from './recommendations.js'
import { products } from './data/products.js'
import { initialCart } from './data/user.js'

const byId = (id) => products.find((p) => p.id === id)
const bestSellers = [...products].sort((a, b) => a.bestSellerRank - b.bestSellerRank)

test('every product has a category and a unique best-seller rank', () => {
  assert.ok(products.every((p) => typeof p.category === 'string' && p.category))
  assert.equal(new Set(products.map((p) => p.bestSellerRank)).size, products.length)
})

test('same-category products come first', () => {
  const cart = [{ productId: 6, qty: 1 }] // Ceramic Mug (drinkware)
  const [first] = recommend(cart)
  assert.equal(first.category, 'drinkware')
  assert.equal(first.id, 2) // Steel Water Bottle
})

test('category matches are ordered by best-seller rank', () => {
  const cart = [{ productId: 3, qty: 1 }] // Wireless Earbuds (tech)
  const techIds = recommend(cart, products.length)
    .filter((p) => p.category === 'tech')
    .map((p) => p.id)
  assert.deepEqual(techIds, [14, 9, 11]) // ranks 5, 7, 10
})

test('items in the cart are never recommended', () => {
  const ids = recommend(initialCart, products.length).map((p) => p.id)
  for (const { productId } of initialCart) assert.ok(!ids.includes(productId))
  assert.equal(ids.length, products.length - initialCart.length)
})

test('starting cart favours its categories', () => {
  const recs = recommend(initialCart)
  assert.deepEqual(recs.slice(0, 2).map((p) => p.category).sort(), ['drinkware', 'stationery'])
})

test('empty cart returns best sellers in rank order', () => {
  assert.deepEqual(recommend([]), bestSellers.slice(0, RECOMMENDATION_LIMIT))
})

test('fills up with best sellers when few products match the category', () => {
  const cart = [{ productId: 15, qty: 1 }] // Sticker Pack: only Notebook 3-Pack shares stationery
  const recs = recommend(cart)
  assert.equal(recs[0].id, 5)
  const filler = bestSellers.filter((p) => p.id !== 15 && p.id !== 5).slice(0, RECOMMENDATION_LIMIT - 1)
  assert.deepEqual(recs.slice(1), filler)
})

test('respects the limit', () => {
  assert.equal(recommend(initialCart).length, RECOMMENDATION_LIMIT)
  assert.equal(recommend([], 2).length, 2)
  assert.equal(recommend(initialCart, 0).length, 0)
})

test('adding a recommended product removes it from the list', () => {
  const [first] = recommend(initialCart)
  const next = recommend([...initialCart, { productId: first.id, qty: 1 }])
  assert.ok(!next.some((p) => p.id === first.id))
  assert.ok(byId(first.id))
})
