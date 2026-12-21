import test from 'node:test'
import assert from 'node:assert/strict'
import { rank, parseViews } from './recommendations.js'

const products = [
  { id: 1, category: 'A' },
  { id: 2, category: 'A' },
  { id: 3, category: 'B' },
  { id: 4, category: 'B' },
  { id: 5, category: 'C' },
  { id: 6, category: 'A' },
]
const ids = (list) => list.map((p) => p.id)
const line = (productId) => ({ productId, qty: 1 })

test('cart categories rank first and the cart items are excluded', () => {
  assert.deepEqual(ids(rank(products, [line(1)], {})), [2, 6, 3])
})

test('cart categories rank above viewed-only categories', () => {
  assert.deepEqual(ids(rank(products, [line(3)], { 5: 4 })), [4, 5, 1])
})

test('with an empty cart, suggestions come from the viewed categories', () => {
  assert.deepEqual(ids(rank(products, [], { 5: 1 })), [5, 1, 2])
})

test('ties go to the most viewed product, then catalog order', () => {
  assert.deepEqual(ids(rank(products, [line(1)], { 6: 3, 2: 1 })), [6, 2, 3])
  assert.deepEqual(ids(rank(products, [line(1)], { 6: 1, 2: 1 })), [2, 6, 3])
})

test('a new user with an empty cart gets catalog-order fallback products', () => {
  assert.deepEqual(ids(rank(products, [], {})), [1, 2, 3])
})

test('too few matches are filled with the most viewed, then catalog order', () => {
  const small = [
    { id: 1, category: 'A' },
    { id: 2, category: 'A' },
    { id: 3, category: 'B' },
    { id: 4, category: 'C' },
    { id: 5, category: 'D' },
  ]
  assert.deepEqual(ids(rank(small, [line(1)], {})), [2, 3, 4])
})

test('never recommends more than the limit, and respects a custom limit', () => {
  assert.equal(rank(products, [], {}).length, 3)
  assert.equal(rank(products, [], {}, 2).length, 2)
  assert.equal(rank(products, [], {}, 0).length, 0)
})

test('returns fewer when the catalog has fewer candidates', () => {
  assert.deepEqual(ids(rank(products, products.map((p) => line(p.id)), {})), [])
  assert.deepEqual(ids(rank(products, products.slice(0, 5).map((p) => line(p.id)), {})), [6])
})

test('views of unknown products are ignored', () => {
  assert.deepEqual(ids(rank(products, [], { 99: 5 })), [1, 2, 3])
})

test('parseViews keeps valid counts and drops corrupt data', () => {
  assert.deepEqual(parseViews('{"1":2,"3":1}'), { 1: 2, 3: 1 })
  assert.deepEqual(parseViews('{"1":-1,"x":2,"2":"3","4":1.5,"5":1}'), { 5: 1 })
  for (const bad of ['not json', '[1,2]', 'null', '42', '"str"', '']) assert.deepEqual(parseViews(bad), {})
})
