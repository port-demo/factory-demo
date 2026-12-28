import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { listProducts, getProduct } from '../catalog/index.js'
import { loadCart } from '../cart/index.js'
import { recommend, popularProducts, suggestionsFor, RELATED_CATEGORIES, POPULAR_IDS } from './recommend.js'
import { suggestionsFor as publicSuggestionsFor, MAX_SUGGESTIONS } from './index.js'

const ids = (ps) => ps.map((p) => p.id)

test('suggests up to 3 related products and none already in the cart', () => {
  const cart = loadCart() // mug (Drinkware) and notebooks (Stationery)
  const out = recommend(cart, 'u_1')
  assert.ok(out.length > 0 && out.length <= MAX_SUGGESTIONS)
  for (const p of out) assert.equal(cart.some((l) => l.productId === p.id), false)
})

test('suggestions come from categories related to the cart', () => {
  const cart = [{ productId: 3, qty: 1 }] // Audio
  const out = recommend(cart, 'u_1')
  assert.ok(out.length > 0)
  for (const p of out) assert.ok(RELATED_CATEGORIES.Audio.includes(p.category), p.category)
})

test('the order is stable for the same user', () => {
  const cart = loadCart()
  assert.deepEqual(ids(recommend(cart, 'u_1')), ids(recommend(cart, 'u_1')))
})

test('an empty cart gets popular products', () => {
  assert.deepEqual(ids(recommend([], 'u_1')), POPULAR_IDS.slice(0, 3))
})

test('popular products skip what is in the cart', () => {
  const out = popularProducts([{ productId: POPULAR_IDS[0], qty: 1 }])
  assert.deepEqual(ids(out), POPULAR_IDS.slice(1, 4))
})

test('with nothing related left, popular products are shown', () => {
  const cart = [{ productId: 3, qty: 1 }]
  // Apparel and Drinkware are not related to Audio, so the popular list is used (minus the Audio item in the cart).
  const unrelated = () => [getProduct(3), getProduct(7), getProduct(2)]
  assert.deepEqual(ids(recommend(cart, 'u_1', unrelated)), [2])
})

test('suggestionsFor falls back to popular products when the recommender throws', () => {
  const cart = loadCart()
  const out = suggestionsFor(cart, { recommender: () => { throw new Error('boom') } })
  assert.deepEqual(ids(out), ids(popularProducts(cart)))
  assert.ok(out.length > 0)
})

test('suggestionsFor never throws, even if the catalog fails too', () => {
  const boom = () => { throw new Error('catalog down') }
  assert.deepEqual(suggestionsFor(loadCart(), { listProducts: boom }), [])
})

test('the public API suggests for the signed-in cart', () => {
  assert.ok(publicSuggestionsFor(loadCart()).length > 0)
})

test('adding a suggestion removes it from the next suggestions', () => {
  const cart = loadCart()
  const [first] = publicSuggestionsFor(cart)
  const next = [...cart, { productId: first.id, qty: 1 }]
  assert.equal(ids(publicSuggestionsFor(next)).includes(first.id), false)
})

test('every popular id and related category exists in the catalog', () => {
  for (const id of POPULAR_IDS) assert.ok(getProduct(id), String(id))
  const categories = new Set(listProducts().map((p) => p.category))
  for (const [c, rel] of Object.entries(RELATED_CATEGORIES)) {
    assert.ok(categories.has(c), c)
    for (const r of rel) assert.ok(categories.has(r), r)
  }
})

test('the recommendation code reads only the user id from the profile', () => {
  const dir = fileURLToPath(new URL('.', import.meta.url))
  const src = ['recommend.js', 'index.js'].map((f) => readFileSync(dir + f, 'utf8')).join('\n')
  assert.doesNotMatch(src, /\.(name|email|address)\b/)
  for (const m of src.matchAll(/getCurrentUser\(\)(\.\w+)?/g)) assert.equal(m[1], '.id')
})
