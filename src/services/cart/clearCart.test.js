import test from 'node:test'
import assert from 'node:assert/strict'
import { clearCart, itemCount } from './index.js'

test('clearCart returns an empty cart', () => {
  assert.deepEqual(clearCart(), [])
  assert.equal(itemCount(clearCart()), 0)
})
