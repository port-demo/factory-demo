import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getPreferences } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('the user has saved category preferences, returned as a copy', () => {
  const prefs = getPreferences()
  assert.ok(Array.isArray(prefs.categories) && prefs.categories.length > 0)
  prefs.categories.push('Changed')
  assert.ok(!getPreferences().categories.includes('Changed'))
})
