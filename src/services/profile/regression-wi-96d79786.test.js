import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test('the signed-in user name is the real name, not the "profile.first name" placeholder', () => {
  const { name } = getCurrentUser()
  assert.notEqual(name, 'profile.first name')
  assert.equal(name, 'Alex Rivera')
})

test('the avatar initial (first letter of the name) is "A"', () => {
  assert.equal(getCurrentUser().name[0], 'A')
})
