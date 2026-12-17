import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('preferredCategories is an optional list of category names', () => {
  const { preferredCategories } = getCurrentUser()
  assert.ok(Array.isArray(preferredCategories))
  for (const c of preferredCategories) assert.equal(typeof c, 'string')
})
