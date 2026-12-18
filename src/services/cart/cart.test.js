import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart, setQty, itemCount, upsellSuggestions, UPSELL_PRICE_CAP } from './index.js'
import { listProducts } from '../catalog/index.js'
import { subtotal, shipping, total } from '../pricing/index.js'

test('the signed-in user starts with a mug and two notebooks', () => {
  assert.deepEqual(loadCart(), [
    { productId: 6, qty: 1 },
    { productId: 5, qty: 2 },
  ])
  assert.equal(itemCount(loadCart()), 3)
})

test('loadCart returns a copy, so callers cannot change the stored cart', () => {
  loadCart()[0].qty = 99
  assert.equal(loadCart()[0].qty, 1)
})

test('addToCart increments existing and appends new', () => {
  const cart = loadCart()
  assert.equal(addToCart(cart, 6).find((l) => l.productId === 6).qty, 2)
  assert.equal(addToCart(cart, 1).length, 3)
})

test('addToCart ignores an unknown product', () => {
  const cart = loadCart()
  assert.equal(addToCart(cart, 999), cart)
})

test('setQty removes the line at zero and updates otherwise', () => {
  const cart = loadCart()
  assert.equal(setQty(cart, 6, 0).some((l) => l.productId === 6), false)
  assert.equal(setQty(cart, 5, 4).find((l) => l.productId === 5).qty, 4)
})

test('upsell suggests the three cheapest products under $20 that are not in the cart, in order', () => {
  const names = upsellSuggestions(loadCart()).map((p) => [p.name, p.price])
  assert.deepEqual(names, [
    ['Sticker Pack', 5],
    ['Running Socks', 9.99],
    ['Phone Stand', 11],
  ])
})

test('upsell only suggests products strictly under the cap and never more than the limit', () => {
  const all = upsellSuggestions([{ productId: 1, qty: 1 }], 100)
  assert.ok(all.length > 3)
  assert.ok(all.every((p) => p.price < UPSELL_PRICE_CAP))
  assert.equal(upsellSuggestions(loadCart()).length, 3)
  assert.equal(upsellSuggestions(loadCart(), 1).length, 1)
})

test('upsell excludes products already in the cart and backfills with the next cheapest', () => {
  const cart = addToCart(loadCart(), 15) // Sticker Pack
  assert.deepEqual(upsellSuggestions(cart).map((p) => p.id), [7, 9, 13])
})

test('upsell is empty for an empty cart or a cart holding every product under $20', () => {
  assert.deepEqual(upsellSuggestions([]), [])
  const cheap = listProducts().filter((p) => p.price < UPSELL_PRICE_CAP)
  const full = cheap.map((p) => ({ productId: p.id, qty: 1 }))
  assert.deepEqual(upsellSuggestions(full), [])
})

test('adding an upsell item adds one unit and recalculates count, subtotal, shipping and total', () => {
  const cart = loadCart()
  const [pick] = upsellSuggestions(cart)
  const next = addToCart(cart, pick.id)
  assert.equal(itemCount(next), itemCount(cart) + 1)
  assert.equal(next.find((l) => l.productId === pick.id).qty, 1)
  assert.equal(Math.round((subtotal(next) - subtotal(cart)) * 100), Math.round(pick.price * 100))
  assert.equal(Math.round(total(next) * 100), Math.round((subtotal(next) + shipping(next)) * 100))
})
