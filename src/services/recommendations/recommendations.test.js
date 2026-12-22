import test from 'node:test'
import assert from 'node:assert/strict'
import { listProducts, getProduct } from '../catalog/index.js'
import { recommend, recordEvent, clearHistory } from './index.js'
import { rank, MAX_RECOMMENDATIONS, POPULAR_IDS } from './rules.js'

const categoriesOf = (recs) => recs.map((p) => p.category)
const ids = (recs) => recs.map((p) => p.id)

test.beforeEach(() => {
  delete globalThis.localStorage
  clearHistory()
})

test('shows at most 3 recommendations', () => {
  assert.equal(MAX_RECOMMENDATIONS, 3)
  assert.equal(recommend([]).length, 3)
  assert.equal(recommend([{ productId: 6, qty: 1 }]).length, 3)
})

test('never recommends a product already in the cart', () => {
  const cart = [3, 6, 2, 1].map((productId) => ({ productId, qty: 1 }))
  const recs = recommend(cart)
  for (const p of recs) assert.ok(!cart.some((l) => l.productId === p.id), `${p.name} is in the cart`)
  assert.equal(recs.length, 3)
})

test('a cart item category drives same-category suggestions', () => {
  // Ceramic Mug (Drinkware) is in the cart, so the other Drinkware product ranks first.
  const recs = recommend([{ productId: 6, qty: 1 }])
  assert.equal(recs[0].category, 'Drinkware')
  assert.equal(recs[0].id, 2)
})

test('viewed and bought items raise the rank of their categories', () => {
  assert.notEqual(recommend([])[0].category, 'Fitness')
  recordEvent('viewed', 8) // Yoga Mat, Fitness
  assert.equal(recommend([])[0].category, 'Fitness')

  clearHistory()
  recordEvent('bought', 14) // Mechanical Keyboard, Tech
  assert.deepEqual(categoriesOf(recommend([])).slice(0, 1), ['Tech'])
  assert.equal(recommend([])[0].id, 14) // not in the cart, and the more popular of the two Tech products
})

test('a bought event outweighs a viewed event', () => {
  recordEvent('viewed', 8) // Fitness
  recordEvent('bought', 4) // Home
  assert.equal(recommend([])[0].category, 'Home')
})

test('an empty cart with no history shows the popular items', () => {
  assert.deepEqual(ids(recommend([])), POPULAR_IDS.slice(0, 3))
})

test('popularity breaks ties between categories with the same score', () => {
  const recs = rank(listProducts(), [], [])
  assert.deepEqual(ids(recs), POPULAR_IDS.slice(0, 3))
})

test('the popular list only holds real, unique products', () => {
  assert.equal(new Set(POPULAR_IDS).size, POPULAR_IDS.length)
  for (const id of POPULAR_IDS) assert.ok(getProduct(id), `product ${id}`)
  assert.equal(POPULAR_IDS.length, listProducts().length)
})

test('recommendations change with the cart, with no stored state of their own', () => {
  const before = ids(recommend([{ productId: 6, qty: 1 }]))
  const after = ids(recommend([{ productId: 6, qty: 1 }, { productId: 2, qty: 1 }]))
  assert.notDeepEqual(before, after)
  assert.ok(!after.includes(2))
})

test('a history that cannot be read still gives recommendations', () => {
  globalThis.localStorage = {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem() {},
    removeItem() {},
  }
  assert.deepEqual(ids(recommend([])), POPULAR_IDS.slice(0, 3))
  assert.equal(recommend([{ productId: 6, qty: 1 }])[0].id, 2)
})

test('a corrupt history still gives recommendations', () => {
  globalThis.localStorage = { getItem: () => '{not json', setItem() {}, removeItem() {} }
  assert.deepEqual(ids(recommend([])), POPULAR_IDS.slice(0, 3))
  globalThis.localStorage = { getItem: () => '{"a":1}', setItem() {}, removeItem() {} }
  assert.deepEqual(ids(recommend([])), POPULAR_IDS.slice(0, 3))
})

test('a storage that refuses writes does not break recordEvent', () => {
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {
      throw new Error('full')
    },
    removeItem() {},
  }
  assert.doesNotThrow(() => recordEvent('viewed', 8))
})

test('recordEvent ignores unknown products and event types', () => {
  recordEvent('viewed', 999)
  recordEvent('clicked', 8)
  assert.deepEqual(ids(recommend([])), POPULAR_IDS.slice(0, 3))
})

test('history stores only product ids and event types, keyed by the user id', () => {
  const store = new Map()
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  }
  recordEvent('viewed', 8)
  recordEvent('bought', 6)
  assert.deepEqual([...store.keys()], ['port-shop.history.u_1'])
  assert.deepEqual(JSON.parse(store.get('port-shop.history.u_1')), [
    { type: 'viewed', productId: 8 },
    { type: 'bought', productId: 6 },
  ])
  assert.ok(!store.get('port-shop.history.u_1').includes('alex'))
})

test('history keeps only the most recent 50 events', () => {
  const store = new Map()
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  }
  for (let i = 0; i < 60; i++) recordEvent('viewed', 1)
  assert.equal(JSON.parse(store.get('port-shop.history.u_1')).length, 50)
})

test('clearHistory removes the history', () => {
  recordEvent('viewed', 8)
  assert.equal(recommend([])[0].category, 'Fitness')
  clearHistory()
  assert.deepEqual(ids(recommend([])), POPULAR_IDS.slice(0, 3))
})
