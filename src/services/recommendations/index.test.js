import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { recommend, recordView } from './index.js'

const KEY = 'recommendations:views:u_1'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v)
    },
  }
}
const useStorage = (s) => Object.defineProperty(globalThis, 'localStorage', { value: s, configurable: true, writable: true })
const ids = (list) => list.map((p) => p.id)

beforeEach(() => useStorage(memoryStorage()))

test('a new user with an empty cart sees 3 fallback products', () => {
  assert.equal(recommend([]).length, 3)
})

test('with a cart item, recommends same-category products not in the cart', () => {
  // 6 is a Ceramic Mug (Drinkware); 2 is the only other Drinkware product.
  const result = recommend([{ productId: 6, qty: 1 }])
  assert.equal(result.length, 3)
  assert.equal(result[0].id, 2)
  assert.ok(!ids(result).includes(6))
})

test('a recorded view is stored under the user id and shapes an empty cart', () => {
  recordView(3) // Wireless Earbuds (Audio)
  assert.deepEqual(JSON.parse(localStorage.getItem(KEY)), { 3: 1 })
  assert.deepEqual(ids(recommend([])).slice(0, 2), [3, 11])
})

test('views accumulate and survive a reload (a fresh read of the same storage)', () => {
  recordView(3)
  recordView(3)
  recordView(11)
  assert.deepEqual(JSON.parse(localStorage.getItem(KEY)), { 3: 2, 11: 1 })
  assert.deepEqual(ids(recommend([])).slice(0, 2), [3, 11])
})

test('an unknown product is not recorded', () => {
  recordView(999)
  assert.equal(localStorage.getItem(KEY), null)
})

test('corrupt stored views are ignored', () => {
  useStorage(memoryStorage({ [KEY]: '{not json' }))
  assert.equal(recommend([{ productId: 6, qty: 1 }]).length, 3)
  recordView(3) // overwrites the corrupt value
  assert.deepEqual(JSON.parse(localStorage.getItem(KEY)), { 3: 1 })
})

test('works without any storage', () => {
  useStorage(undefined)
  recordView(3)
  assert.equal(recommend([]).length, 3)
})

test('storage that throws is tolerated', () => {
  useStorage({
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('blocked')
    },
  })
  recordView(3)
  assert.equal(recommend([]).length, 3)
})
