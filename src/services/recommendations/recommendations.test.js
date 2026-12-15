import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart } from '../cart/index.js'
import { getProduct } from '../catalog/index.js'
import {
  MAX_RECOMMENDATIONS,
  MAX_VIEWED,
  POPULAR_PRODUCT_IDS,
  getViewedIds,
  recordView,
  recommend,
} from './index.js'

const KEY = 'shop.recommendations.viewed.u_1'
const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = String(v)
    },
  }
}
const ids = (products) => products.map((p) => p.id)

test('the seed cart gets 4 recommendations, none in the cart, ranked by category match', () => {
  const recs = recommend(loadCart())
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  const inCart = loadCart().map((l) => l.productId)
  assert.ok(recs.every((p) => !inCart.includes(p.id)))
  // Drinkware (Steel Water Bottle) and Stationery (Sticker Pack) match the cart; popular items fill the rest.
  assert.deepEqual(ids(recs), [2, 15, 3, 1])
})

test('items already in the cart are never recommended', () => {
  const cart = POPULAR_PRODUCT_IDS.map((productId) => ({ productId, qty: 1 }))
  const recs = recommend(cart)
  assert.ok(recs.every((p) => !POPULAR_PRODUCT_IDS.includes(p.id)))
})

test('the limit is respected', () => {
  assert.equal(recommend(loadCart(), [], 2).length, 2)
  assert.equal(recommend([], [], 10).length, POPULAR_PRODUCT_IDS.length)
})

test('viewing a product raises other products of its category', () => {
  const cart = loadCart()
  assert.deepEqual(ids(recommend(cart)), [2, 15, 3, 1])
  // Viewing two Tech products pulls Tech items ahead of the popular fallback.
  assert.deepEqual(ids(recommend(cart, [14, 9])), [2, 15, 9, 14])
  assert.deepEqual(ids(recommend([], [14])), [9, 14, 3, 1])
})

test('cart categories outrank viewed categories, ties go to the lowest id', () => {
  // Cart: Mug (Drinkware, 3). Views: Tech x2 (2). Drinkware first, then Tech by id.
  const recs = recommend([{ productId: 6, qty: 1 }], [9, 14], 3)
  assert.deepEqual(ids(recs), [2, 9, 14])
})

test('an empty cart with no views shows popular items in rank order', () => {
  assert.deepEqual(ids(recommend([], [])), POPULAR_PRODUCT_IDS.slice(0, MAX_RECOMMENDATIONS))
})

test('bad history is ignored', () => {
  const clean = ids(recommend(loadCart()))
  for (const bad of [null, 'x', 7, {}, [null, 'a', 999, -1, 1.5]]) {
    assert.deepEqual(ids(recommend(loadCart(), bad)), clean)
  }
  assert.deepEqual(ids(recommend(undefined, undefined)), POPULAR_PRODUCT_IDS.slice(0, MAX_RECOMMENDATIONS))
})

test('recordView stores the most recent first, once each, capped at 20', () => {
  const storage = memoryStorage()
  assert.deepEqual(recordView(3, storage), [3])
  assert.deepEqual(recordView(5, storage), [5, 3])
  assert.deepEqual(recordView(3, storage), [3, 5])
  assert.deepEqual(JSON.parse(storage.data[KEY]), [3, 5])
  for (let i = 1; i <= 16; i++) recordView(i, storage)
  assert.equal(getViewedIds(storage).length, 16)
  assert.ok(MAX_VIEWED >= 16)
})

test('recordView ignores unknown products', () => {
  const storage = memoryStorage()
  assert.deepEqual(recordView(999, storage), [])
  assert.equal(storage.data[KEY], undefined)
})

test('broken or missing storage gives an empty history and never throws', () => {
  assert.deepEqual(getViewedIds(memoryStorage({ [KEY]: '{not json' })), [])
  assert.deepEqual(getViewedIds(memoryStorage({ [KEY]: '"text"' })), [])
  assert.deepEqual(getViewedIds(null), [])
  const throwing = {
    getItem: () => {
      throw new Error('denied')
    },
    setItem: () => {
      throw new Error('full')
    },
  }
  assert.deepEqual(getViewedIds(throwing), [])
  assert.deepEqual(recordView(3, throwing), [3])
  assert.deepEqual(recordView(3, null), [3])
})

test('adding a recommendation to the cart removes it from the list', () => {
  const cart = loadCart()
  const first = recommend(cart)[0]
  const next = recommend(addToCart(cart, first.id))
  assert.ok(!ids(next).includes(first.id))
  assert.equal(next.length, MAX_RECOMMENDATIONS)
})
