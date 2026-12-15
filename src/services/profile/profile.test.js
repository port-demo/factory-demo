import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getPreferredCategories } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('preferred categories are a list of category names', () => {
  const prefs = getPreferredCategories()
  assert.ok(Array.isArray(prefs) && prefs.length > 0)
  for (const c of prefs) assert.equal(typeof c, 'string')
})
