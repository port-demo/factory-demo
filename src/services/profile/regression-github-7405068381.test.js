import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser } from './index.js'

test('the signed-in user is shown by their real full name, Alex Rivera', () => {
  assert.equal(getCurrentUser().name, 'Alex Rivera')
})
