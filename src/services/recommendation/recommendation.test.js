import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct } from '../catalog/index.js'

const MUG = 6 // Drinkware
const audioUser = { favoriteCategories: ['Audio'] }
const category = (p) => p.category

test('favorite category products come first and the cart item is excluded', () => {
  const picks = recommend([{ productId: MUG, qty: 1 }], audioUser)
  assert.deepEqual(picks.map(category).slice(0, 2), ['Audio', 'Audio'])
  assert.ok(!picks.some((p) => p.id === MUG))
})

test('products in the same category as a cart item rank before the rest', () => {
  const picks = recommend([{ productId: MUG, qty: 1 }], { favoriteCategories: [] })
  assert.equal(picks[0].category, 'Drinkware')
  assert.equal(picks[0].id, 2)
})

test('never more than 3, no duplicates, none already in the cart', () => {
  const cart = [{ productId: 3, qty: 1 }, { productId: 11, qty: 2 }]
  const picks = recommend(cart, audioUser)
  assert.ok(picks.length <= MAX_RECOMMENDATIONS)
  assert.equal(new Set(picks.map((p) => p.id)).size, picks.length)
  for (const p of picks) assert.ok(!cart.some((l) => l.productId === p.id))
})

test('the list changes with the cart', () => {
  const before = recommend([], audioUser).map((p) => p.id)
  const after = recommend([{ productId: before[0], qty: 1 }], audioUser).map((p) => p.id)
  assert.ok(!after.includes(before[0]))
  assert.notDeepEqual(before, after)
})

test('empty cart with favorites recommends favorite categories first', () => {
  const picks = recommend([], audioUser)
  assert.equal(picks.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(picks.slice(0, 2).map(category), ['Audio', 'Audio'])
})

test('empty cart and no favorites recommends nothing', () => {
  assert.deepEqual(recommend([], { favoriteCategories: [] }), [])
  assert.deepEqual(recommend([], {}), [])
})

test('a full cart leaves fewer or no recommendations without failing', () => {
  const all = Array.from({ length: 16 }, (_, i) => ({ productId: i + 1, qty: 1 }))
  assert.ok(all.every((l) => getProduct(l.productId)))
  assert.deepEqual(recommend(all, audioUser), [])
})

test('a failure returns an empty list instead of throwing', () => {
  assert.deepEqual(recommend(null, audioUser), [])
  assert.deepEqual(recommend(undefined, undefined), [])
})
