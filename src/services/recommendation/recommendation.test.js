import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { recommend, popularProducts, MAX_RECOMMENDATIONS, POPULAR_PRODUCT_IDS } from './index.js'
import { getProduct } from '../catalog/index.js'

const line = (productId, qty = 1) => ({ productId, qty })
const ids = (products) => products.map((p) => p.id)

test('Ceramic Mug and Notebook 3-Pack suggest Drinkware and Stationery products not in the cart', () => {
  const result = recommend([line(6), line(5, 2)])
  assert.ok(result.length > 0 && result.length <= MAX_RECOMMENDATIONS)
  assert.deepEqual(ids(result).sort((a, b) => a - b), [2, 15]) // Steel Water Bottle, Sticker Pack
  for (const p of result) assert.ok(['Drinkware', 'Stationery'].includes(p.category))
})

test('never suggests a product that is in the cart', () => {
  for (const cart of [[line(6)], [line(2), line(6), line(5), line(15)], [line(1), line(3), line(14)]]) {
    const inCart = cart.map((l) => l.productId)
    for (const p of recommend(cart)) assert.ok(!inCart.includes(p.id), `${p.name} is in the cart`)
  }
})

test('shows at most 4 products', () => {
  const result = recommend([line(4)]) // Home has 3 products, 2 left
  assert.ok(result.length <= 4)
  assert.equal(recommend([line(3)], 1).length, 1)
  assert.equal(popularProducts([]).length, 4)
})

test('suggestions follow the cart: adding or removing an item changes them', () => {
  const before = ids(recommend([line(6)]))
  assert.deepEqual(before, [2])
  assert.deepEqual(ids(recommend([line(6), line(5)])).sort((a, b) => a - b), [2, 15])
  assert.deepEqual(ids(recommend([line(5)])), [15]) // Drinkware removed
})

test('an empty cart shows popular products', () => {
  assert.deepEqual(ids(recommend([])), POPULAR_PRODUCT_IDS.slice(0, MAX_RECOMMENDATIONS))
})

test('falls back to popular products when the cart categories have nothing left', () => {
  const cart = [line(2), line(6)] // both Drinkware products
  const result = recommend(cart)
  assert.equal(result.length, MAX_RECOMMENDATIONS)
  assert.deepEqual(ids(result), POPULAR_PRODUCT_IDS.filter((id) => ![2, 6].includes(id)).slice(0, MAX_RECOMMENDATIONS))
})

test('a cart line with an unknown product is ignored', () => {
  assert.deepEqual(ids(recommend([line(999)])), POPULAR_PRODUCT_IDS.slice(0, MAX_RECOMMENDATIONS))
})

test('the popular ranking only lists real products, once each', () => {
  for (const id of POPULAR_PRODUCT_IDS) assert.ok(getProduct(id), `unknown product ${id}`)
  assert.equal(new Set(POPULAR_PRODUCT_IDS).size, POPULAR_PRODUCT_IDS.length)
})

test('the recommendation code does not touch the profile service', () => {
  const dir = join(fileURLToPath(import.meta.url), '..')
  for (const f of readdirSync(dir).filter((f) => /\.js$/.test(f) && !/\.test\.js$/.test(f))) {
    assert.doesNotMatch(readFileSync(join(dir, f), 'utf8'), /profile|getCurrentUser/i, f)
  }
})
