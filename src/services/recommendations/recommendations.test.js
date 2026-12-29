import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { recommend, MAX_RECOMMENDATIONS } from './index.js'
import { loadCart, addToCart, setQty } from '../cart/index.js'
import { getCurrentUser } from '../profile/index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const ids = (r) => r.products.map((p) => p.id)

test('a cart with items gets up to 4 recommendations, none already in the cart', () => {
  const cart = loadCart()
  const r = recommend(cart)
  assert.equal(r.popular, false)
  assert.ok(r.products.length > 0 && r.products.length <= MAX_RECOMMENDATIONS)
  const inCart = cart.map((l) => l.productId)
  for (const id of ids(r)) assert.ok(!inCart.includes(id), `product ${id} is already in the cart`)
  assert.equal(new Set(ids(r)).size, r.products.length)
})

test('recommendations follow the categories in the cart', () => {
  const r = recommend([{ productId: 6, qty: 1 }]) // Ceramic Mug, Drinkware
  assert.equal(getProduct(ids(r)[0]).category, 'Drinkware')
})

test('recommendations change when cart items are added or removed', () => {
  const base = [{ productId: 3, qty: 1 }] // Wireless Earbuds, Audio
  const before = ids(recommend(base))
  const added = ids(recommend(addToCart(base, 8))) // plus Yoga Mat, Fitness
  assert.notDeepEqual(added, before)
  assert.ok(!added.includes(8))
  const removed = ids(recommend(setQty(addToCart(base, 8), 8, 0)))
  assert.deepEqual(removed, before)
})

test('a product added to the cart is no longer suggested', () => {
  const cart = loadCart()
  const first = ids(recommend(cart))[0]
  assert.ok(!ids(recommend(addToCart(cart, first))).includes(first))
})

test('profile info changes the results for different users', () => {
  const cart = loadCart()
  const results = new Set()
  for (let i = 0; i < 20; i++) {
    const user = { name: `User ${i}`, address: `${i} Main St`, email: `user${i}@example.com` }
    results.add(JSON.stringify(ids(recommend(cart, user))))
  }
  assert.ok(results.size > 1, 'every user got the same recommendations')
})

test('the same user always gets the same recommendations', () => {
  const cart = loadCart()
  const user = getCurrentUser()
  assert.deepEqual(ids(recommend(cart, user)), ids(recommend(cart, { ...user })))
})

test('profile info only orders equally relevant products: it never adds an irrelevant one', () => {
  const cart = [{ productId: 6, qty: 1 }]
  const baseline = new Set()
  for (let i = 0; i < 20; i++) {
    for (const p of recommend(cart, { name: `U${i}`, address: `A${i}`, email: `u${i}@x.io` }).products) baseline.add(p.category)
  }
  assert.ok([...baseline].every((c) => ['Drinkware', 'Stationery', 'Home', 'Fitness'].includes(c)))
})

test('an empty cart shows popular items', () => {
  const r = recommend([])
  assert.equal(r.popular, true)
  assert.equal(r.products.length, MAX_RECOMMENDATIONS)
})

test('popular items skip products already in the cart', () => {
  const popularIds = ids(recommend([]))
  const r = recommend([], getCurrentUser())
  assert.deepEqual(ids(r), popularIds)
  const cart = popularIds.map((productId) => ({ productId, qty: 1 }))
  // not an empty cart, but a cart with the popular items: whatever is shown is not in it
  for (const id of ids(recommend(cart))) assert.ok(!popularIds.includes(id))
})

test('a cart with only unknown products falls back to popular items', () => {
  const r = recommend([{ productId: 999, qty: 1 }])
  assert.equal(r.popular, true)
  assert.equal(r.products.length, MAX_RECOMMENDATIONS)
})

test('an error falls back to popular items instead of throwing', () => {
  const r = recommend([{ productId: 6, qty: 1 }], { get name() { throw new Error('boom') } })
  assert.equal(r.popular, true)
  assert.equal(r.products.length, MAX_RECOMMENDATIONS)
  assert.equal(recommend(null).popular, true)
})

test('recommendations are catalog products', () => {
  const all = listProducts().map((p) => p.id)
  for (const id of ids(recommend(loadCart()))) assert.ok(all.includes(id))
})

test('profile data is never logged', () => {
  const user = getCurrentUser()
  const seen = []
  const methods = ['log', 'info', 'warn', 'error', 'debug']
  const originals = methods.map((m) => console[m])
  methods.forEach((m) => { console[m] = (...a) => seen.push(a.join(' ')) })
  try {
    recommend(loadCart(), user)
    recommend([], user)
    recommend([{ productId: 6, qty: 1 }], { get name() { throw new Error(user.email) } })
  } finally {
    methods.forEach((m, i) => { console[m] = originals[i] })
  }
  assert.deepEqual(seen, [])
})

test('the service never logs, stores or sends data', () => {
  const src = readFileSync(fileURLToPath(new URL('./recommendations.js', import.meta.url)), 'utf8')
  assert.doesNotMatch(src, /console\.|fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|document\.cookie/)
})
