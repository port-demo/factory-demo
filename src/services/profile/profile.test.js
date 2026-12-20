import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('the signed-in user has favorite categories', () => {
  const { favoriteCategories } = getCurrentUser()
  assert.ok(Array.isArray(favoriteCategories) && favoriteCategories.length > 0)
})
