import test from 'node:test'
import assert from 'node:assert/strict'
import { readViewed, recordViewed, MAX_VIEWED } from './history.js'

const fakeStorage = (initial = {}) => {
  const data = { ...initial }
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v) } }
}

test('records views most recent first, without duplicates', () => {
  const s = fakeStorage()
  recordViewed('u_1', 3, s)
  recordViewed('u_1', 5, s)
  assert.deepEqual(recordViewed('u_1', 3, s), [3, 5])
  assert.deepEqual(readViewed('u_1', s), [3, 5])
})

test('keeps only the 20 most recent views', () => {
  const s = fakeStorage()
  for (let id = 1; id <= 25; id++) recordViewed('u_1', id, s)
  const viewed = readViewed('u_1', s)
  assert.equal(viewed.length, MAX_VIEWED)
  assert.equal(viewed[0], 25)
  assert.equal(viewed.at(-1), 6)
})

test('history is kept per user and stores only product ids', () => {
  const s = fakeStorage()
  recordViewed('u_1', 2, s)
  assert.deepEqual(readViewed('u_2', s), [])
  assert.deepEqual(Object.values(s.data).map((v) => JSON.parse(v)), [[2]])
})

test('corrupt storage data is ignored', () => {
  assert.deepEqual(readViewed('u_1', fakeStorage({ 'shop.viewed.u_1': '{not json' })), [])
  assert.deepEqual(readViewed('u_1', fakeStorage({ 'shop.viewed.u_1': '{"a":1}' })), [])
  assert.deepEqual(readViewed('u_1', fakeStorage({ 'shop.viewed.u_1': '[1,"x",null,2.5,-3,2,2]' })), [1, 2])
})

test('blocked or missing storage does not throw', () => {
  const blocked = {
    getItem: () => { throw new Error('denied') },
    setItem: () => { throw new Error('denied') },
  }
  assert.deepEqual(readViewed('u_1', blocked), [])
  assert.deepEqual(recordViewed('u_1', 4, blocked), [4])
  assert.deepEqual(readViewed('u_1', null), [])
  assert.deepEqual(recordViewed('u_1', 4, null), [4])
})

test('ignores an invalid product id', () => {
  const s = fakeStorage()
  assert.deepEqual(recordViewed('u_1', 'abc', s), [])
  assert.deepEqual(s.data, {})
})
