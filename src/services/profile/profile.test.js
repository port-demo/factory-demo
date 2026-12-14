import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getPurchasedProductIds } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('the signed-in user has past purchases, exposed as product ids only', () => {
  const ids = getPurchasedProductIds()
  assert.ok(ids.length > 0)
  assert.ok(ids.every((id) => Number.isInteger(id)))
})

test('getPurchasedProductIds returns a copy, so callers cannot change the history', () => {
  getPurchasedProductIds().push(999)
  assert.ok(!getPurchasedProductIds().includes(999))
})
