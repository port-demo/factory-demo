import test from 'node:test'
import assert from 'node:assert/strict'
import { rank } from './recommend.js'
import { recommend } from './index.js'

const products = [
  { id: 1, name: 'A', category: 'Bags' },
  { id: 2, name: 'B', category: 'Drinkware' },
  { id: 3, name: 'C', category: 'Audio' },
  { id: 4, name: 'D', category: 'Drinkware' },
  { id: 5, name: 'E', category: 'Drinkware', inStock: false },
  { id: 6, name: 'F', category: 'Drinkware' },
  { id: 7, name: 'G', category: 'Audio' },
]
const line = (productId, qty = 1) => ({ productId, qty })
const ids = (list) => list.map((p) => p.id)

test('same-category products come first, then others, each ordered by id', () => {
  assert.deepEqual(ids(rank([line(2)], products, 10)), [4, 6, 1, 3, 7])
})

test('products already in the cart are never recommended', () => {
  const result = ids(rank([line(2), line(4)], products, 10))
  assert.ok(!result.includes(2) && !result.includes(4))
})

test('out-of-stock products never appear, a missing flag counts as in stock', () => {
  assert.ok(!ids(rank([line(2)], products, 10)).includes(5))
  assert.ok(ids(rank([line(2)], products, 10)).includes(4))
})

test('an empty cart gets no recommendations', () => {
  assert.deepEqual(rank([], products), [])
  assert.deepEqual(recommend([]), [])
})

test('the limit caps the list, default 3', () => {
  assert.equal(rank([line(2)], products, 2).length, 2)
  assert.equal(rank([line(2)], products).length, 3)
  assert.deepEqual(rank([line(2)], products, 0), [])
})

test('the result is deterministic and leaves its inputs alone', () => {
  const cart = [line(2)]
  assert.deepEqual(rank(cart, products), rank(cart, products))
  assert.deepEqual(ids(products), [1, 2, 3, 4, 5, 6, 7])
})

test('a cart with every product leaves nothing to recommend', () => {
  assert.deepEqual(rank(products.map((p) => line(p.id)), products), [])
})

test('with the real catalog, a Ceramic Mug cart recommends Drinkware first', () => {
  const result = recommend([line(6)])
  assert.equal(result.length, 3)
  assert.equal(result[0].name, 'Steel Water Bottle')
  assert.ok(result.every((p) => p.id !== 6))
})
