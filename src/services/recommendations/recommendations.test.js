import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { recommend, recommendWithFallback, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct, listPopularProducts } from '../catalog/index.js'

const line = (productId, qty = 1) => ({ productId, qty })
const order = (...ids) => ({ id: 'o_test', lines: ids.map((id) => line(id)) })
const ids = (products) => products.map((p) => p.id)
const popularIds = () => ids(listPopularProducts())

test('shows at most 3 products and never one already in the cart', () => {
  const cart = [line(6), line(5), line(3)]
  const recs = recommend(cart, [order(9)])
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  for (const p of recs) assert.ok(!cart.some((l) => l.productId === p.id))
})

test('products sharing a category with cart items rank above unrelated ones', () => {
  // Ceramic Mug is Drinkware; the Steel Water Bottle is the only other Drinkware product.
  const recs = recommend([line(6)], [order(7)])
  assert.equal(recs[0].id, 2)
  assert.equal(getProduct(recs[0].id).category, 'Drinkware')
})

test('categories bought before rank above unrelated ones', () => {
  // Bags has no other product, so history decides: Audio was bought before.
  const recs = recommend([line(1)], [order(3)])
  assert.equal(recs[0].category, 'Audio')
  assert.equal(recs[0].id, 3) // Audio ties are broken by popularity
})

test('cart categories rank above bought-before categories', () => {
  const recs = recommend([line(6)], [order(3)])
  assert.equal(recs[0].category, 'Drinkware')
})

test('the same inputs always give the same order', () => {
  assert.deepEqual(ids(recommend([line(6)], [order(3)])), ids(recommend([line(6)], [order(3)])))
})

test('an empty cart shows popular products', () => {
  assert.deepEqual(ids(recommend([], [order(3)])), popularIds().slice(0, 3))
})

test('a user with no order history shows popular products, none already in the cart', () => {
  const popular = popularIds()
  assert.deepEqual(ids(recommend([line(popular[0])], [])), popular.slice(1, 4))
})

test('if the recommendation call throws, popular products show instead', () => {
  assert.throws(() => recommend(null, []))
  assert.deepEqual(ids(recommendWithFallback(null, [])), popularIds().slice(0, 3))
  const broken = [{ id: 'o_bad' }] // no lines: reading it throws
  assert.deepEqual(ids(recommendWithFallback([line(6)], broken)), popularIds().filter((id) => id !== 6).slice(0, 3))
})

test('the fallback also leaves out products already in the cart', () => {
  const popular = popularIds()
  assert.deepEqual(ids(recommendWithFallback([line(popular[0])], 'not an array')), popular.slice(1, 4))
})

test('name, email and address are never read', () => {
  const trap = {
    get name() { throw new Error('read name') },
    get email() { throw new Error('read email') },
    get address() { throw new Error('read address') },
  }
  const history = [Object.defineProperties(order(3, 9), Object.getOwnPropertyDescriptors(trap))]
  assert.doesNotThrow(() => recommend([line(6)], history))
  const source = readFileSync(new URL('./recommendations.js', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /profile|\.(name|email|address)\b|console\./)
})
