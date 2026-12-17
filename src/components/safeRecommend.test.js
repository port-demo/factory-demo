import test from 'node:test'
import assert from 'node:assert/strict'
import { safeRecommend } from './safeRecommend.js'

test('returns the recommendations for a cart', () => {
  const recs = safeRecommend([{ productId: 6, qty: 1 }])
  assert.equal(recs.length, 3)
})

test('an empty cart gives an empty list', () => {
  assert.deepEqual(safeRecommend([]), [])
})

test('when the service throws, the list is empty instead of an error', () => {
  const failing = () => {
    throw new Error('boom')
  }
  assert.deepEqual(safeRecommend([{ productId: 6, qty: 1 }], failing), [])
})
