import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart, setQty, itemCount } from './index.js'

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
  assert.equal(setQty(cart, 6, undefined, 0).some((l) => l.productId === 6), false)
  assert.equal(setQty(cart, 5, undefined, 4).find((l) => l.productId === 5).qty, 4)
})

test('the same product in two colors makes two lines; the same color twice adds quantity', () => {
  let cart = addToCart([], 1, 'Navy')
  cart = addToCart(cart, 1, 'Olive')
  assert.deepEqual(cart, [
    { productId: 1, color: 'Navy', qty: 1 },
    { productId: 1, color: 'Olive', qty: 1 },
  ])
  cart = addToCart(cart, 1, 'Navy')
  assert.equal(cart.length, 2)
  assert.equal(cart[0].qty, 2)
  assert.equal(itemCount(cart), 3)
})

test('addToCart ignores a color the product does not offer', () => {
  const cart = loadCart()
  assert.equal(addToCart(cart, 1, 'Pink'), cart)
  assert.equal(addToCart(cart, 6, 'Black'), cart)
})

test('a colored product added without a color gets its first color', () => {
  assert.deepEqual(addToCart([], 12), [{ productId: 12, color: 'Black', qty: 1 }])
})

test('setQty changes only the line with that color', () => {
  const cart = addToCart(addToCart([], 1, 'Navy'), 1, 'Olive')
  const next = setQty(cart, 1, 'Olive', 3)
  assert.equal(next.find((l) => l.color === 'Olive').qty, 3)
  assert.equal(next.find((l) => l.color === 'Navy').qty, 1)
  assert.deepEqual(setQty(cart, 1, 'Navy', 0), [{ productId: 1, color: 'Olive', qty: 1 }])
})
