import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getViewedIds, recordView, clearViewed, MAX_VIEWED } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('recordView keeps the most recent first, without duplicates', () => {
  clearViewed()
  recordView(3)
  recordView(5)
  assert.deepEqual(recordView(3), [3, 5])
  assert.deepEqual(getViewedIds(), [3, 5])
  clearViewed()
})

test('recordView caps the history at the 20 most recent', () => {
  clearViewed()
  for (let id = 1; id <= 25; id++) recordView(id)
  const ids = getViewedIds()
  assert.equal(ids.length, MAX_VIEWED)
  assert.equal(ids[0], 25)
  assert.equal(ids.at(-1), 6)
  clearViewed()
})

test('recordView ignores values that are not product ids', () => {
  clearViewed()
  assert.deepEqual(recordView('abc'), [])
  assert.deepEqual(recordView(undefined), [])
  assert.deepEqual(getViewedIds(), [])
})
