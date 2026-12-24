import test from 'node:test'
import assert from 'node:assert/strict'
import { recommend, MAX_SUGGESTIONS } from './recommend.js'
import { recommendForCart } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'
import { loadCart, addToCart } from '../cart/index.js'

const products = listProducts()
const cartOf = (...ids) => ids.map((productId) => ({ productId, qty: 1 }))
const categoriesOf = (list) => list.map((p) => p.category)

test('a Bags item in the cart gets a Drinkware suggestion', () => {
  const picks = recommend(cartOf(1), 'u_1', products)
  assert.ok(categoriesOf(picks).includes('Drinkware'))
})

test('an empty cart gets no suggestions', () => {
  assert.deepEqual(recommend([], 'u_1', products), [])
  assert.deepEqual(recommendForCart([]), [])
})

test('never suggests a product already in the cart', () => {
  for (const p of products) {
    const cart = cartOf(p.id, 2, 6)
    const ids = new Set(cart.map((l) => l.productId))
    for (const pick of recommend(cart, 'u_1', products)) assert.equal(ids.has(pick.id), false)
  }
})

test('suggests at most 3 products', () => {
  const picks = recommend(cartOf(1, 10, 8), 'u_1', products)
  assert.ok(picks.length > 0 && picks.length <= MAX_SUGGESTIONS)
})

test('a fully covered pairing is not suggested again', () => {
  const cart = cartOf(1, 2, 6)
  assert.equal(recommend(cart, 'u_1', products).some((p) => p.category === 'Drinkware'), false)
})

test('two user ids with the same cart can get differently ordered suggestions', () => {
  const a = recommend(cartOf(1), 'u_1', products).map((p) => p.id)
  const b = recommend(cartOf(1), 'u_2', products).map((p) => p.id)
  assert.notDeepEqual(a, b)
})

test('an unknown user id still gets suggestions from the cart pairings', () => {
  assert.ok(recommend(cartOf(1), 'nobody', products).length > 0)
})

test('the signed-in user gets suggestions for the seed cart, and adding one updates the cart', () => {
  const cart = loadCart()
  const [first] = recommendForCart(cart)
  assert.ok(first)
  assert.ok(getProduct(first.id))
  assert.ok(addToCart(cart, first.id).some((l) => l.productId === first.id))
})
