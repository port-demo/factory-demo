import test from 'node:test'
import assert from 'node:assert/strict'
import { recommendForCart, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts } from '../catalog/index.js'

const ids = (cart) => recommendForCart(cart).map((p) => p.id)
const line = (productId) => ({ productId, qty: 1 })
const all = listProducts()
const byCategory = (c) => all.filter((p) => p.category === c).map((p) => p.id)

test('an empty cart has no recommendations', () => {
  assert.deepEqual(recommendForCart([]), [])
})

test('one category: other products of that category, never the ones in the cart', () => {
  const category = all.find((p) => all.filter((q) => q.category === p.category).length >= 2).category
  const [first, ...rest] = byCategory(category)
  const got = ids([line(first)])
  assert.deepEqual(got, rest.slice(0, MAX_RECOMMENDATIONS))
  assert.ok(!got.includes(first))
  assert.ok(recommendForCart([line(first)]).every((p) => p.category === category))
})

test('several categories: recommendations come from each category in the cart', () => {
  const multi = [...new Set(all.map((p) => p.category))].filter((c) => byCategory(c).length >= 2).slice(0, 2)
  assert.equal(multi.length, 2)
  const cart = multi.map((c) => line(byCategory(c)[0]))
  const got = recommendForCart(cart)
  assert.ok(got.length > 0)
  assert.ok(got.every((p) => multi.includes(p.category)))
  assert.ok(got.every((p) => !cart.some((l) => l.productId === p.id)))
})

test('at most 3 recommendations, in catalog order', () => {
  const cart = [...new Set(all.map((p) => p.category))].map((c) => line(byCategory(c)[0]))
  const pool = all.filter((p) => !cart.some((l) => l.productId === p.id))
  assert.ok(pool.length > MAX_RECOMMENDATIONS)
  assert.deepEqual(ids(cart), pool.map((p) => p.id).slice(0, MAX_RECOMMENDATIONS))
})

test('every product of the category is already in the cart: nothing to recommend', () => {
  const category = all[0].category
  const cart = byCategory(category).map(line)
  assert.deepEqual(recommendForCart(cart), [])
})

test('a line for an unknown product is ignored', () => {
  assert.deepEqual(recommendForCart([line(999)]), [])
})
