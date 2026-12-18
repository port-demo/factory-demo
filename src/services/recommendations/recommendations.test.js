import test from 'node:test'
import assert from 'node:assert/strict'
import { getRecommendations, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const ids = (list) => list.map((p) => p.id)
const line = (productId) => ({ productId, qty: 1 })

test('empty cart with past orders recommends products from past-order categories', () => {
  const recs = getRecommendations([], 'u_1')
  assert.ok(recs.length > 0 && recs.length <= MAX_RECOMMENDATIONS)
  for (const p of recs) assert.ok(['Audio', 'Drinkware', 'Fitness'].includes(p.category), p.name)
})

test('a category in the cart outranks a category only in past orders', () => {
  // Stationery is only in the cart (+2); Audio is only in history (+1).
  const recs = getRecommendations([line(5)], 'u_1')
  assert.equal(recs[0].category, 'Stationery')
  assert.equal(getProduct(recs[0].id).id, 15)
  assert.ok(recs.slice(1).every((p) => p.category !== 'Stationery'))
})

test('a category in both the cart and past orders scores highest', () => {
  // Drinkware is in the cart and in past orders (+3): the Ceramic Mug beats Audio (+1).
  const recs = getRecommendations([line(2)], 'u_1')
  assert.equal(recs[0].id, 6)
})

test('popularity breaks ties between equal scores', () => {
  const recs = getRecommendations([], 'u_1')
  const audio = recs.filter((p) => p.category === 'Audio')
  assert.equal(audio[0].id, 3)
  assert.ok(audio[0].popularity >= audio[audio.length - 1].popularity)
})

test('items already in the cart are never recommended', () => {
  const cart = [line(3), line(11), line(8)]
  const recs = getRecommendations(cart, 'u_1')
  for (const p of recs) assert.ok(!ids(cart.map((l) => getProduct(l.productId))).includes(p.id))
})

test('out-of-stock items are never recommended', () => {
  const outOfStock = listProducts().filter((p) => !p.inStock)
  assert.ok(outOfStock.length >= 1, 'the demo needs an out-of-stock product')
  for (const cart of [[], [line(9)], [line(14)]]) {
    for (const userId of ['u_1', 'nobody']) {
      const recs = ids(getRecommendations(cart, userId))
      for (const p of outOfStock) assert.ok(!recs.includes(p.id), p.name)
    }
  }
})

test('with no history and an empty cart, the most popular in-stock products show', () => {
  const expected = listProducts()
    .filter((p) => p.inStock)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 3)
    .map((p) => p.id)
  assert.deepEqual(ids(getRecommendations([], 'nobody')), expected)
})

test('never more than 3 recommendations', () => {
  assert.equal(getRecommendations([], 'nobody').length, 3)
  assert.ok(getRecommendations([line(1)], 'u_1').length <= 3)
})

test('the list changes as the cart changes', () => {
  const before = ids(getRecommendations([], 'u_1'))
  const after = ids(getRecommendations([line(before[0])], 'u_1'))
  assert.ok(!after.includes(before[0]))
})

test('nothing qualifies: empty list', () => {
  const everyInStock = listProducts().filter((p) => p.inStock).map((p) => line(p.id))
  assert.deepEqual(getRecommendations(everyInStock, 'u_1'), [])
})
