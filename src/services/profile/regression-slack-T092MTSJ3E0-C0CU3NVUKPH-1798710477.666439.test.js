import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test('the signed-in user is named Alex Rivera (header chip shows the name and the initial "A")', () => {
  const u = getCurrentUser()
  assert.equal(u.name, 'Alex Rivera')
  assert.equal(u.name[0], 'A')
})
