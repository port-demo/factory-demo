import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, DEFAULT_LIMIT } from './index.js'

// Real catalog: 1 Bags, 2 and 6 Drinkware, 3 and 11 Audio, 4, 13 and 16 Home, 5 and 15 Stationery, 7 and 12 Apparel, 8 Fitness, 9 and 14 Tech, 10 Accessories.
const ids = (list) => list.map((p) => p.id)
const line = (productId) => ({ productId, qty: 1 })

test('recommends products in the same category as a cart item, excluding what is in the cart', () => {
  assert.deepEqual(ids(recommend({ cartItems: [line(6)], viewedIds: [] })), [2])
  assert.deepEqual(ids(recommend({ cartItems: [line(4)], viewedIds: [] })), [13, 16])
})

test('never recommends a product that is already in the cart', () => {
  const cartItems = [line(4), line(13)]
  assert.ok(!ids(recommend({ cartItems, viewedIds: [] })).some((id) => [4, 13].includes(id)))
})

test('shows at most 4 by default, and respects limit', () => {
  const viewedIds = [1, 2, 3, 4, 5, 7, 8, 9, 10]
  assert.equal(recommend({ cartItems: [], viewedIds }).length, DEFAULT_LIMIT)
  assert.equal(recommend({ cartItems: [], viewedIds, limit: 2 }).length, 2)
  assert.deepEqual(recommend({ cartItems: [], viewedIds, limit: 0 }), [])
})

test('cart categories rank above viewed categories, ties by product id', () => {
  // cart: Drinkware (mug), viewed: Audio. Drinkware match (2) comes before Audio matches (1).
  assert.deepEqual(ids(recommend({ cartItems: [line(6)], viewedIds: [3] })), [2, 3, 11])
})

test('a product matching both cart and viewed categories ranks highest', () => {
  // cart: Home (4), viewed: Home product 16 and Audio. 13 and 16 are Home (2+1), Audio 3 and 11 are 1.
  assert.deepEqual(ids(recommend({ cartItems: [line(4)], viewedIds: [16, 3] })), [13, 16, 3, 11])
})

test('empty cart recommends from viewed history only', () => {
  assert.deepEqual(ids(recommend({ cartItems: [], viewedIds: [8, 10] })), [8, 10])
})

test('viewing a product moves recommendations toward its category', () => {
  const cartItems = [line(6)]
  const before = ids(recommend({ cartItems, viewedIds: [] }))
  const after = ids(recommend({ cartItems, viewedIds: [14] }))
  assert.ok(!before.includes(9) && after.includes(9) && after.includes(14))
})

test('no cart and no history recommends nothing', () => {
  assert.deepEqual(recommend({ cartItems: [], viewedIds: [] }), [])
  assert.deepEqual(recommend(), [])
})

test('ignores unknown product ids in the cart and in the history', () => {
  assert.deepEqual(recommend({ cartItems: [line(999)], viewedIds: [998] }), [])
})

test('excludes unavailable products', () => {
  const products = [
    { id: 1, name: 'A', category: 'X' },
    { id: 2, name: 'B', category: 'X', available: false },
    { id: 3, name: 'C', category: 'X', available: true },
  ]
  // Product ids come from the real catalog, so use a real cart item and fake candidate list in its category.
  const cartItems = [line(6)]
  const sameCategory = products.map((p) => ({ ...p, category: 'Drinkware', id: p.id + 100 }))
  assert.deepEqual(ids(recommend({ cartItems, viewedIds: [], products: sameCategory })), [101, 103])
})
