import test from 'node:test'
import assert from 'node:assert/strict'
import { listProducts } from '../catalog/index.js'
import { listSimilarProducts, DEFAULT_LIMIT } from './index.js'
import { pickSimilar } from './recommendations.js'

const ids = (list) => list.map((p) => p.id)

test('only products from the same category are recommended', () => {
  // Home: Desk Lamp (4), Plant Pot (13), Throw Blanket (16)
  const similar = listSimilarProducts(4)
  assert.ok(similar.length > 0)
  for (const p of similar) assert.equal(p.category, 'Home')
})

test('the open product never appears in its own recommendations', () => {
  for (const p of listProducts()) {
    assert.ok(!ids(listSimilarProducts(p.id)).includes(p.id), `product ${p.id} recommends itself`)
  }
})

test('products are ranked by closest price', () => {
  // Desk Lamp 34.00: Throw Blanket 42.00 (diff 8) is closer than Plant Pot 16.50 (diff 17.50)
  assert.deepEqual(ids(listSimilarProducts(4)), [16, 13])
  // Throw Blanket 42.00: Desk Lamp (8) then Plant Pot (25.50)
  assert.deepEqual(ids(listSimilarProducts(16)), [4, 13])
})

test('a price tie is broken by the lower id', () => {
  const open = { id: 1, category: 'A', price: 10 }
  const candidates = [
    { id: 9, category: 'A', price: 12 },
    { id: 3, category: 'A', price: 8 },
    { id: 5, category: 'A', price: 10.1 },
  ]
  assert.deepEqual(ids(pickSimilar(open, candidates)), [5, 3, 9])
})

test('the list is capped at 3 by default and honours an explicit limit', () => {
  assert.equal(DEFAULT_LIMIT, 3)
  const open = { id: 1, category: 'A', price: 10 }
  const candidates = [2, 3, 4, 5, 6].map((id) => ({ id, category: 'A', price: 10 + id }))
  assert.deepEqual(ids(pickSimilar(open, candidates)), [2, 3, 4])
  assert.deepEqual(ids(pickSimilar(open, candidates, 1)), [2])
  assert.deepEqual(pickSimilar(open, candidates, 0), [])
  for (const p of listProducts()) assert.ok(listSimilarProducts(p.id).length <= 3)
  assert.deepEqual(ids(listSimilarProducts(4, 1)), [16])
})

test('a product alone in its category has no recommendations', () => {
  // Bags: Canvas Backpack is the only one
  assert.deepEqual(listSimilarProducts(1), [])
})

test('an unknown id gives an empty list', () => {
  assert.deepEqual(listSimilarProducts(999), [])
  assert.deepEqual(listSimilarProducts(undefined), [])
})
