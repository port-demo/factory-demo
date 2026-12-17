import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts } from '../catalog/index.js'

const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))
const ids = (list) => list.map((p) => p.id)
const MUG = 6 // Drinkware
const BOTTLE = 2 // Drinkware
const NOTEBOOK = 5 // Stationery

test('a Drinkware item in the cart ranks other Drinkware first and never returns the cart items', () => {
  const recs = recommend(cartOf(MUG), undefined)
  assert.equal(recs[0].id, BOTTLE)
  assert.ok(!ids(recs).includes(MUG))
})

test('same-category products outrank higher-popularity products from other categories', () => {
  const recs = recommend(cartOf(NOTEBOOK), undefined)
  assert.equal(recs[0].category, 'Stationery')
})

test('cart signal (+2) beats a preference (+1)', () => {
  const recs = recommend(cartOf(MUG), { preferredCategories: ['Audio'] })
  assert.equal(recs[0].category, 'Drinkware')
  assert.equal(recs[1].category, 'Audio')
})

test('a preferred category is boosted when the cart gives no signal', () => {
  const recs = recommend([], { preferredCategories: ['Fitness'] })
  assert.equal(recs[0].category, 'Fitness')
})

test('a category that is both in the cart and preferred scores highest', () => {
  const recs = recommend(cartOf(MUG), { preferredCategories: ['Drinkware', 'Audio'] })
  assert.equal(recs[0].category, 'Drinkware')
})

test('out-of-stock products never appear, even when their category matches', () => {
  const outOfStock = listProducts().filter((p) => !p.inStock)
  assert.ok(outOfStock.length > 0)
  for (const p of outOfStock) {
    const recs = recommend(cartOf(p.id === 1 ? 2 : 1), { preferredCategories: [p.category] })
    assert.ok(!ids(recs).includes(p.id), `${p.name} is out of stock`)
  }
  const accessories = recommend([], { preferredCategories: ['Accessories'] })
  assert.ok(accessories.every((p) => p.inStock))
})

test('an empty cart and no user falls back to the most popular in-stock products', () => {
  const recs = recommend([], undefined)
  const expected = listProducts().filter((p) => p.inStock).sort((a, b) => a.popularity - b.popularity).slice(0, MAX_RECOMMENDATIONS)
  assert.deepEqual(ids(recs), ids(expected))
})

test('a user without preferences gets the same result as a guest', () => {
  assert.deepEqual(recommend(cartOf(MUG), {}), recommend(cartOf(MUG), undefined))
})

test('ties are broken by popularity', () => {
  const recs = recommend([], { preferredCategories: ['Home'] }) // Desk Lamp and Plant Pot tie at +1
  const home = recs.filter((p) => p.category === 'Home')
  assert.deepEqual(home.map((p) => p.popularity), [...home.map((p) => p.popularity)].sort((a, b) => a - b))
})

test('shows at most 3 products, and fills with popular items when few categories match', () => {
  const recs = recommend(cartOf(MUG), undefined) // only one other Drinkware product
  assert.equal(recs.length, MAX_RECOMMENDATIONS)
  assert.equal(recs[0].id, BOTTLE)
  assert.ok(recs.every((p) => p.inStock))
  assert.equal(new Set(ids(recs)).size, recs.length)
})

test('the result updates when the cart changes', () => {
  const before = recommend(cartOf(MUG), undefined)
  const after = recommend(cartOf(MUG, BOTTLE), undefined)
  assert.ok(ids(before).includes(BOTTLE))
  assert.ok(!ids(after).includes(BOTTLE))
})

test('returns an empty list only when nothing is in stock', () => {
  const stock = listProducts().map((p) => p.inStock)
  assert.ok(stock.includes(true))
  const everything = cartOf(...listProducts().map((p) => p.id))
  assert.deepEqual(recommend(everything, undefined), [])
})

test('works on frozen inputs, so it cannot mutate the cart or the user', () => {
  const user = Object.freeze({ preferredCategories: Object.freeze(['Tech']) })
  const cart = Object.freeze(cartOf(MUG).map((l) => Object.freeze(l)))
  assert.doesNotThrow(() => recommend(cart, user))
})
