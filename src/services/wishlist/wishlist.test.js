import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { loadWishlist, toggleWishlist, removeFromWishlist, wishlistCount } from './index.js'

const KEY = 'wishlist:u_1'
let store

beforeEach(() => {
  store = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
  })
})

test('a new wishlist is empty', () => {
  assert.deepEqual(loadWishlist(), [])
  assert.equal(wishlistCount([]), 0)
})

test('toggleWishlist saves a product and the count goes up by one', () => {
  const list = toggleWishlist(loadWishlist(), 3)
  assert.deepEqual(list, [3])
  assert.equal(wishlistCount(list), 1)
})

test('toggleWishlist on a saved product removes it, so there are no duplicates', () => {
  const saved = toggleWishlist([], 3)
  assert.deepEqual(toggleWishlist(saved, 3), [])
})

test('toggleWishlist does not change the list it is given', () => {
  const list = [1]
  toggleWishlist(list, 2)
  assert.deepEqual(list, [1])
})

test('toggleWishlist ignores an unknown product', () => {
  const list = [1]
  assert.equal(toggleWishlist(list, 999), list)
  assert.equal(store.has(KEY), false)
})

test('saved products are still there after a reload', () => {
  toggleWishlist(toggleWishlist([], 2), 5)
  assert.deepEqual(loadWishlist(), [2, 5])
})

test('removeFromWishlist deletes one product and keeps the others', () => {
  const list = removeFromWishlist([2, 5], 2)
  assert.deepEqual(list, [5])
  assert.deepEqual(loadWishlist(), [5])
})

test('removeFromWishlist leaves the list alone when the product is not saved', () => {
  const list = [2]
  assert.equal(removeFromWishlist(list, 5), list)
})

test('unknown and duplicate ids in storage are dropped and do not crash', () => {
  store.set(KEY, JSON.stringify([1, 999, 1, 'x', null, 4]))
  assert.deepEqual(loadWishlist(), [1, 4])
  assert.deepEqual(JSON.parse(store.get(KEY)), [1, 4])
})

test('corrupt storage reads as an empty wishlist', () => {
  store.set(KEY, 'not json')
  assert.deepEqual(loadWishlist(), [])
  store.set(KEY, '{"a":1}')
  assert.deepEqual(loadWishlist(), [])
})

test('the wishlist still works when local storage is missing', () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: undefined })
  assert.deepEqual(loadWishlist(), [])
  assert.deepEqual(toggleWishlist([], 1), [1])
})
