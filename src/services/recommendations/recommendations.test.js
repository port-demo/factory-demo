import test from 'node:test'
import assert from 'node:assert/strict'
import { listProducts } from '../catalog/index.js'
import { listSimilarProducts, DEFAULT_LIMIT } from './index.js'
import { pickSimilar } from './recommendations.js'

const ids = (list) => list.map((p) => p.id)

test('products from the same category come first', () => {
  // Home: Desk Lamp (4), Plant Pot (13), Throw Blanket (16)
  const similar = listSimilarProducts(4)
  assert.deepEqual(similar.slice(0, 2).map((p) => p.category), ['Home', 'Home'])
})

test('the open product never appears in its own recommendations', () => {
  for (const p of listProducts()) {
    assert.ok(!ids(listSimilarProducts(p.id)).includes(p.id), `product ${p.id} recommends itself`)
  }
})

test('products are ranked by closest price', () => {
  // Desk Lamp 34.00: Throw Blanket 42.00 (diff 8) is closer than Plant Pot 16.50 (diff 17.50)
  assert.deepEqual(ids(listSimilarProducts(4, 2)), [16, 13])
  // Throw Blanket 42.00: Desk Lamp (8) then Plant Pot (25.50)
  assert.deepEqual(ids(listSimilarProducts(16, 2)), [4, 13])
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

test('a product alone in its category is still given 3 recommendations from other categories', () => {
  // Bags: Canvas Backpack is the only one
  const similar = listSimilarProducts(1)
  assert.equal(similar.length, DEFAULT_LIMIT)
  assert.ok(similar.every((p) => p.category !== 'Bags'))
})

test('every product gets a full list of recommendations', () => {
  for (const p of listProducts()) assert.equal(listSimilarProducts(p.id).length, DEFAULT_LIMIT, `product ${p.id}`)
})

test('a short same-category list is filled from other categories, closest price first', () => {
  const open = { id: 1, category: 'A', price: 10 }
  const candidates = [
    { id: 2, category: 'B', price: 10 },
    { id: 3, category: 'A', price: 50 },
    { id: 4, category: 'B', price: 11 },
    { id: 5, category: 'C', price: 9.5 },
  ]
  // same category (3) first, then the other categories by price distance: 2 (0), 5 (0.5)
  assert.deepEqual(ids(pickSimilar(open, candidates)), [3, 2, 5])
})

test('no other product in the catalog gives an empty list', () => {
  assert.deepEqual(pickSimilar({ id: 1, category: 'A', price: 10 }, [{ id: 1, category: 'A', price: 10 }]), [])
})

test('an unknown id gives an empty list', () => {
  assert.deepEqual(listSimilarProducts(999), [])
  assert.deepEqual(listSimilarProducts(undefined), [])
})
