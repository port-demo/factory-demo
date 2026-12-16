import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart } from '../cart/index.js'
import { recommend, recordBrowse, clearHistory, hasHistory, getHistory, POPULAR_IDS } from './index.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v) },
    removeItem: (k) => { delete data[k] },
  }
}
const KEY = 'port-shop:history:u_1'
const ids = (r) => r.products.map((p) => p.id)

test('seeded purchases rank their categories first, ties by id, nothing already in the cart', () => {
  const s = memoryStorage()
  const r = recommend(loadCart(), s)
  assert.equal(r.personalized, true)
  // Audio (3, 11) and Home (4, 13, 16) were bought: all score 2, so lowest ids first.
  assert.deepEqual(ids(r), [3, 4, 11, 13])
  const cart = [{ productId: 3, qty: 1 }, { productId: 4, qty: 1 }]
  assert.deepEqual(ids(recommend(cart, s)), [11, 13, 16])
})

test('a purchased category outranks a browsed one, and a browsed one adds to the score', () => {
  const s = memoryStorage({ [KEY]: JSON.stringify({ purchases: [{ productId: 3, ts: 1 }], browsing: [{ productId: 9, ts: 2 }, { productId: 11, ts: 3 }] }) })
  // Audio = 2 + 1, Tech = 1, everything else 0.
  assert.deepEqual(ids(recommend([], s)), [3, 11, 9, 14])
})

test('recordBrowse updates the recommendations', () => {
  const s = memoryStorage({ [KEY]: JSON.stringify({ purchases: [], browsing: [] }) })
  assert.equal(recordBrowse(8, s, 100), true)
  assert.deepEqual(getHistory(s).browsing, [{ productId: 8, ts: 100 }])
  assert.deepEqual(ids(recommend([{ productId: 8, qty: 1 }], s)), POPULAR_IDS.filter((i) => i !== 8).slice(0, 4))
  assert.deepEqual(ids(recommend([], s)), [8])
})

test('recordBrowse ignores unknown products and keeps only the latest 50 entries', () => {
  const s = memoryStorage()
  assert.equal(recordBrowse(999, s), false)
  for (let i = 0; i < 60; i++) recordBrowse(1, s, i)
  assert.equal(getHistory(s).browsing.length, 50)
  assert.equal(getHistory(s).browsing.at(-1).ts, 59)
})

test('no history: 4 popular items in fixed order, skipping what is in the cart', () => {
  const s = memoryStorage({ [KEY]: JSON.stringify({ purchases: [], browsing: [] }) })
  const r = recommend([], s)
  assert.equal(r.personalized, false)
  assert.deepEqual(ids(r), POPULAR_IDS.slice(0, 4))
  assert.deepEqual(ids(recommend([{ productId: 3, qty: 1 }], s)), POPULAR_IDS.slice(1, 5))
})

test('clearHistory removes browsing and purchase signals and shows popular items', () => {
  const s = memoryStorage()
  recordBrowse(8, s)
  assert.equal(hasHistory(s), true)
  assert.equal(clearHistory(s), true)
  assert.equal(hasHistory(s), false)
  assert.deepEqual(getHistory(s), { purchases: [], browsing: [] })
  assert.deepEqual(ids(recommend([], s)), POPULAR_IDS.slice(0, 4))
})

test('corrupt storage shows popular items without throwing', () => {
  for (const bad of ['{not json', 'null', '{"purchases":1,"browsing":[]}', '{"purchases":[{"productId":"x"}],"browsing":[]}']) {
    const s = memoryStorage({ [KEY]: bad })
    assert.deepEqual(ids(recommend([], s)), POPULAR_IDS.slice(0, 4))
    assert.equal(hasHistory(s), false)
  }
})

test('blocked or failing storage shows popular items without throwing', () => {
  const failing = {
    getItem() { throw new Error('SecurityError') },
    setItem() { throw new Error('QuotaExceeded') },
  }
  assert.deepEqual(ids(recommend([], failing)), POPULAR_IDS.slice(0, 4))
  assert.equal(recordBrowse(1, failing), false)
  assert.equal(clearHistory(failing), false)
  assert.deepEqual(ids(recommend([], null)), POPULAR_IDS.slice(0, 4))
  assert.equal(recordBrowse(1, null), false)
  assert.equal(clearHistory(null), false)
})
