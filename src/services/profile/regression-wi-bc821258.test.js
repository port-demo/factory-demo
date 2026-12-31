import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test("the profile shows the user's real name, not the 'profile.first name' placeholder", () => {
  const u = getCurrentUser()
  assert.notEqual(u.name, 'profile.first name')
  assert.equal(u.name, 'Alex Rivera')
})

test('the avatar initial is the first letter of the real name', () => {
  const u = getCurrentUser()
  assert.equal(u.name[0], 'A')
})
