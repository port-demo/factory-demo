import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart, setQty, itemCount, itemCountLabel } from './index.js'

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

test('itemCountLabel counts units and pluralises', () => {
  assert.equal(itemCountLabel([]), '0 items')
  assert.equal(itemCountLabel([{ productId: 6, qty: 1 }]), '1 item')
  assert.equal(itemCountLabel(loadCart()), '3 items')
  assert.equal(itemCountLabel([{ productId: 6, qty: 2 }, { productId: 5, qty: 1 }]), '3 items')
})

test('item count follows add, remove and quantity changes', () => {
  const cart = loadCart()
  assert.equal(itemCount(addToCart(cart, 6)), 4)
  assert.equal(itemCount(setQty(cart, 5, 1)), 2)
  assert.equal(itemCountLabel(setQty(setQty(cart, 6, 0), 5, 0)), '0 items')
})
