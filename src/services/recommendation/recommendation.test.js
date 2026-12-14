import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { recommend, recommendationHeading, MAX_RECOMMENDATIONS } from './index.js'
import { getProduct } from '../catalog/index.js'

test('an empty cart gets no recommendations', () => {
  assert.deepEqual(recommend([]), [])
})

test('same-category products not in the cart rank first', () => {
  // Steel Water Bottle (Drinkware) in the cart: the Ceramic Mug is the other Drinkware product.
  assert.equal(recommend([{ productId: 2, qty: 1 }])[0], 6)
})

test('at most 3 recommendations, none already in the cart', () => {
  const cart = [{ productId: 6, qty: 1 }, { productId: 5, qty: 2 }]
  const ids = recommend(cart)
  assert.ok(ids.length <= MAX_RECOMMENDATIONS)
  for (const l of cart) assert.ok(!ids.includes(l.productId))
  assert.equal(new Set(ids).size, ids.length)
})

test('below the free shipping threshold, a product that clears it comes right after same-category ones', () => {
  // Mug only: subtotal 14, gap 61. Bottle is same category, then the cheapest product >= 61.
  const ids = recommend([{ productId: 6, qty: 1 }])
  assert.equal(ids[0], 2)
  assert.ok(getProduct(ids[1]).price >= 61)
})

test('above the threshold, ties after category go to the lower price', () => {
  assert.deepEqual(recommend([{ productId: 14, qty: 1 }]), [9, 15, 7]) // Phone Stand (Tech), then cheapest
})

test('fewer than 3 matches shows what is available; nothing left gives an empty list', () => {
  const everything = Array.from({ length: 16 }, (_, i) => ({ productId: i + 1, qty: 1 }))
  assert.deepEqual(recommend(everything), [])
  assert.deepEqual(recommend(everything.slice(0, 15)), [16])
})

test('heading uses the first name, and falls back for a guest', () => {
  assert.equal(recommendationHeading('Alex'), 'Picked for you, Alex')
  assert.equal(recommendationHeading(undefined), 'Picked for you')
  assert.equal(recommendationHeading(''), 'Picked for you')
})

test('recommendation code never reads email or address', () => {
  for (const f of ['index.js', 'recommend.js']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^\/\/.*$/gm, '')
    assert.ok(!/email|address|profile/i.test(src), f)
  }
})
