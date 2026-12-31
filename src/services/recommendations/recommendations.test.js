import test from 'node:test'
import assert from 'node:assert/strict'
import { getProduct } from '../catalog/index.js'
import { loadCart, addToCart } from '../cart/index.js'
import { recommend, recommendForCart, getPurchaseHistory, MAX_RECOMMENDATIONS } from './index.js'
import { POPULAR_PRODUCT_IDS } from './recommendations.js'

const ids = (products) => products.map((p) => p.id)
const categoryOf = (id) => getProduct(id).category

test('the demo user has a sample purchase history', () => {
  assert.deepEqual(getPurchaseHistory(), [1, 3, 8, 2])
})

test('an empty cart with the sample history shows up to 4 products', () => {
  const recs = recommendForCart([])
  assert.ok(recs.length > 0 && recs.length <= MAX_RECOMMENDATIONS)
})

test('recommendations are never in the cart or in the purchase history', () => {
  const cart = loadCart()
  const history = getPurchaseHistory()
  for (const p of recommendForCart(cart)) {
    assert.equal(cart.some((l) => l.productId === p.id), false)
    assert.equal(history.includes(p.id), false)
  }
})

test('recommendations come from the categories of cart items or past purchases', () => {
  const cart = loadCart()
  const allowed = new Set([...cart.map((l) => l.productId), ...getPurchaseHistory()].map(categoryOf))
  for (const p of recommendForCart(cart)) assert.ok(allowed.has(p.category), p.name)
})

test('cart categories rank above purchase-history categories, ties by product id', () => {
  // Cart: Notebook (Stationery). History: Backpack (Bags), Earbuds (Audio).
  const recs = recommend([{ productId: 5, qty: 1 }], [1, 3])
  assert.deepEqual(ids(recs), [15, 11])
})

test('ties inside a rank are broken by product id', () => {
  // Cart: Mug (Drinkware); nothing purchased. Remaining Drinkware: Steel Water Bottle.
  assert.deepEqual(ids(recommend([{ productId: 6, qty: 1 }], [])), [2])
  // History: Phone Stand (Tech). Remaining Tech: Mechanical Keyboard.
  assert.deepEqual(ids(recommend([], [9])), [14])
})

test('adding a product removes it from the list and brings category matches for it', () => {
  const history = getPurchaseHistory()
  assert.deepEqual(ids(recommend([], history)), [6, 11])
  // Notebook is Stationery: its category match (Sticker Pack) appears first.
  assert.deepEqual(ids(recommend(addToCart([], 5), history)), [15, 6, 11])
  // Ceramic Mug leaves the list once it is in the cart.
  assert.deepEqual(ids(recommend(addToCart(addToCart([], 5), 6), history)), [15, 11])
})

test('never returns more than the limit', () => {
  assert.equal(recommend([], [1, 2, 3, 4, 5, 6, 7], 2).length, 2)
  assert.ok(recommend([], [4, 13, 16, 1, 3, 8]).length <= MAX_RECOMMENDATIONS)
})

test('with an empty cart and no history, popular products are shown', () => {
  assert.deepEqual(ids(recommend([], [])), POPULAR_PRODUCT_IDS.slice(0, MAX_RECOMMENDATIONS))
})

test('when no product qualifies, popular products are shown, excluding cart and purchases', () => {
  // Cart and history hold every Tech product (9, 14), so no category match is left.
  const recs = recommend([{ productId: 14, qty: 1 }], [9])
  assert.deepEqual(ids(recs), POPULAR_PRODUCT_IDS.filter((id) => id !== 14 && id !== 9).slice(0, MAX_RECOMMENDATIONS))
  // A popular product in the cart is skipped.
  const recs2 = recommend([{ productId: 14, qty: 1 }, { productId: 3, qty: 1 }], [9])
  assert.equal(ids(recs2).includes(3), false)
})
