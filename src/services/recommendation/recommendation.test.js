import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'

const ids = (products) => products.map((p) => p.id)
// Catalog: Home = 4, 13, 16. Drinkware = 2, 6. Stationery = 5, 15. Audio = 3, 11.

test('a Home item in the cart recommends other Home products, never the ones in the cart', () => {
  assert.deepEqual(ids(recommend([{ productId: 4, qty: 1 }], [])), [13, 16])
})

test('never more than 3 recommendations by default', () => {
  const cart = [{ productId: 4, qty: 1 }, { productId: 6, qty: 1 }, { productId: 3, qty: 1 }]
  assert.equal(recommend(cart, []).length, MAX_RECOMMENDATIONS)
  assert.equal(MAX_RECOMMENDATIONS, 3)
})

test('the limit argument is respected', () => {
  assert.deepEqual(ids(recommend([{ productId: 4, qty: 1 }], [], 1)), [13])
  assert.deepEqual(recommend([{ productId: 4, qty: 1 }], [], 0), [])
})

test('empty cart and no history recommends nothing', () => {
  assert.deepEqual(recommend([], []), [])
})

test('empty cart with history recommends from the history categories', () => {
  assert.deepEqual(ids(recommend([], [2])), [2, 6])
})

test('cart categories outrank history categories', () => {
  // Cart: Audio (+2). History: Home (+1).
  const result = ids(recommend([{ productId: 3, qty: 1 }], [4]))
  assert.deepEqual(result, [11, 4, 13])
})

test('a category in both the cart and the history scores highest', () => {
  // Cart: Home item 4 (+2) and history Home (+1) = 3; history Audio only = 1.
  const result = ids(recommend([{ productId: 4, qty: 1 }], [4, 3]))
  assert.deepEqual(result, [13, 16, 3])
})

test('ties are broken by product id', () => {
  // Cart: Stationery (+2) and Drinkware (+2). Candidates 2, 15 tie on score.
  const cart = [{ productId: 5, qty: 1 }, { productId: 6, qty: 1 }]
  assert.deepEqual(ids(recommend(cart, [])), [2, 15])
})

test('products with score 0 are dropped, so fewer than the limit can be returned', () => {
  assert.equal(recommend([{ productId: 4, qty: 1 }], []).length, 2)
})

test('history items that are in the cart are not recommended, unknown ids are ignored', () => {
  assert.deepEqual(ids(recommend([{ productId: 4, qty: 1 }], [999])), [13, 16])
  assert.equal(ids(recommend([{ productId: 4, qty: 1 }], [4])).includes(4), false)
})

test('recommendations are full catalog products', () => {
  const [p] = recommend([{ productId: 4, qty: 1 }], [])
  assert.equal(p.name, 'Plant Pot')
  assert.equal(p.price, 16.5)
})
