import test from 'node:test'
import assert from 'node:assert/strict'
import { loadHistory, recordAdd } from './index.js'

const fakeStorage = () => {
  const data = new Map()
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), data }
}

test('a new user has no history', () => {
  assert.deepEqual(loadHistory(fakeStorage()), [])
})

test('recordAdd stores each product id once, in order', () => {
  const s = fakeStorage()
  recordAdd(4, s)
  recordAdd(13, s)
  assert.deepEqual(recordAdd(4, s), [4, 13])
  assert.deepEqual(loadHistory(s), [4, 13])
})

test('history is stored per user id and holds only product ids', () => {
  const s = fakeStorage()
  recordAdd(4, s)
  assert.deepEqual([...s.data.keys()], ['shop-history:u_1'])
  assert.equal(s.data.get('shop-history:u_1'), '[4]')
})

test('history survives a reload: a new reader sees what was recorded', () => {
  const s = fakeStorage()
  recordAdd(7, s)
  assert.deepEqual(loadHistory(s), [7])
})

test('corrupt or non-id data is ignored', () => {
  const s = fakeStorage()
  s.setItem('shop-history:u_1', 'not json')
  assert.deepEqual(loadHistory(s), [])
  s.setItem('shop-history:u_1', '[1,"x",null,2.5,3]')
  assert.deepEqual(loadHistory(s), [1, 3])
})

test('recordAdd ignores values that are not product ids', () => {
  const s = fakeStorage()
  assert.deepEqual(recordAdd('4', s), [])
  assert.deepEqual(recordAdd(undefined, s), [])
})

test('a storage that throws does not break recordAdd', () => {
  const broken = { getItem: () => null, setItem: () => { throw new Error('full') } }
  assert.deepEqual(recordAdd(4, broken), [4])
})
