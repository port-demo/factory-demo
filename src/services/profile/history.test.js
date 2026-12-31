import test from 'node:test'
import assert from 'node:assert/strict'
import { createHistory } from './history.js'
import { getHistory, recordViewed, recordAdded, clearHistory } from './index.js'

const fakeStorage = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }
}

test('history starts empty', () => {
  assert.deepEqual(createHistory('u_1', fakeStorage()).getHistory(), { viewed: [], added: [] })
})

test('records viewed and added ids, most recent first, without duplicates', () => {
  const h = createHistory('u_1', fakeStorage())
  h.recordViewed(1)
  h.recordViewed(2)
  h.recordViewed(1)
  h.recordAdded(3)
  assert.deepEqual(h.getHistory(), { viewed: [1, 2], added: [3] })
})

test('history is kept per user and holds product ids only', () => {
  const storage = fakeStorage()
  createHistory('u_1', storage).recordViewed(4)
  assert.deepEqual(createHistory('u_2', storage).getHistory(), { viewed: [], added: [] })
  assert.equal(storage.getItem('shop.history.u_1'), '{"viewed":[4],"added":[]}')
})

test('ignores ids that are not integers and survives corrupt storage', () => {
  const storage = fakeStorage()
  const h = createHistory('u_1', storage)
  h.recordViewed('x')
  h.recordAdded(undefined)
  assert.deepEqual(h.getHistory(), { viewed: [], added: [] })
  storage.setItem('shop.history.u_1', 'not json')
  assert.deepEqual(h.getHistory(), { viewed: [], added: [] })
})

test('keeps at most 50 ids and clearHistory empties it', () => {
  const h = createHistory('u_1', fakeStorage())
  for (let i = 1; i <= 60; i++) h.recordViewed(i)
  assert.equal(h.getHistory().viewed.length, 50)
  assert.equal(h.getHistory().viewed[0], 60)
  h.clearHistory()
  assert.deepEqual(h.getHistory(), { viewed: [], added: [] })
})

test('the service API works for the signed-in shopper', () => {
  clearHistory()
  recordViewed(5)
  recordAdded(6)
  assert.deepEqual(getHistory(), { viewed: [5], added: [6] })
  clearHistory()
})
