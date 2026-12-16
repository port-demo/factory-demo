import test from 'node:test'
import assert from 'node:assert/strict'
import {
  loadWishlist,
  saveWishlist,
  toggleWishlist,
  removeFromWishlist,
  isWishlisted,
  wishlistItems,
  parseWishlist,
  STORAGE_KEY,
} from './index.js'

const fakeStorage = (initial) => {
  const data = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
}

test('toggleWishlist stars a product, and unstars it when toggled again', () => {
  const starred = toggleWishlist([], 3)
  assert.deepEqual(starred, [3])
  assert.equal(isWishlisted(starred, 3), true)
  const unstarred = toggleWishlist(starred, 3)
  assert.deepEqual(unstarred, [])
  assert.equal(isWishlisted(unstarred, 3), false)
})

test('toggleWishlist does not change the list it is given', () => {
  const ids = [1]
  toggleWishlist(ids, 2)
  assert.deepEqual(ids, [1])
})

test('toggleWishlist ignores an invalid product id', () => {
  assert.deepEqual(toggleWishlist([1], undefined), [1])
  assert.deepEqual(toggleWishlist([1], '2'), [1])
  assert.deepEqual(toggleWishlist([1], -4), [1])
})

test('removeFromWishlist removes one product and ignores one that is not there', () => {
  assert.deepEqual(removeFromWishlist([1, 2, 3], 2), [1, 3])
  assert.deepEqual(removeFromWishlist([1], 9), [1])
})

test('there is no limit on starred products', () => {
  let ids = []
  for (let i = 1; i <= 200; i++) ids = toggleWishlist(ids, i)
  assert.equal(ids.length, 200)
})

test('a saved wishlist loads back the same', () => {
  const storage = fakeStorage()
  assert.equal(saveWishlist([4, 1, 9], storage), true)
  assert.deepEqual(loadWishlist(storage), [4, 1, 9])
})

test('missing stored data gives an empty wishlist', () => {
  assert.deepEqual(loadWishlist(fakeStorage()), [])
  assert.deepEqual(loadWishlist(null), [])
})

test('unreadable or invalid stored data gives an empty wishlist without throwing', () => {
  for (const raw of ['not json', '{"a":1}', '"text"', '42', 'null', '']) {
    assert.deepEqual(loadWishlist(fakeStorage(raw)), [], raw)
  }
})

test('invalid and duplicate entries are dropped, valid ones kept in order', () => {
  assert.deepEqual(parseWishlist('[3, "x", 3, -1, 1.5, null, 7, 0]'), [3, 7])
})

test('a storage that throws gives an empty wishlist and a failed save, not an error', () => {
  const broken = {
    getItem() { throw new Error('blocked') },
    setItem() { throw new Error('full') },
  }
  assert.deepEqual(loadWishlist(broken), [])
  assert.equal(saveWishlist([1], broken), false)
})

test('wishlistItems marks an available product as available', () => {
  const [item] = wishlistItems([6])
  assert.equal(item.productId, 6)
  assert.equal(item.product.name, 'Ceramic Mug')
  assert.equal(item.available, true)
})

test('wishlistItems keeps a product that left the catalog, as unavailable', () => {
  const [item] = wishlistItems([999])
  assert.equal(item.productId, 999)
  assert.equal(item.product, undefined)
  assert.equal(item.available, false)
})
