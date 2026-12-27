import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test('the profile shows the real user name, Alex Rivera, not a placeholder key', () => {
  const u = getCurrentUser()
  assert.notEqual(u.name, 'profile.first name')
  assert.equal(u.name, 'Alex Rivera')
})
