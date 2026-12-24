import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test('the signed-in user is named Alex Rivera, not a placeholder', () => {
  assert.equal(getCurrentUser().name, 'Alex Rivera')
})
