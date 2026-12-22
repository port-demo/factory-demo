import test from 'node:test'
import assert from 'node:assert/strict'
import { money, SHIPPING_FLAT, FREE_SHIPPING_THRESHOLD } from './index.js'

test('money() shows a whole-dollar amount with two decimals ($54.00)', () => {
  assert.equal(money(54), '$54.00')
})

test('money() keeps a trailing zero cents digit ($4.50, $22.50)', () => {
  assert.equal(money(4.5), '$4.50')
  assert.equal(money(22.5), '$22.50')
})

test('money() does not round cents away ($7.99 shipping, $79.99)', () => {
  assert.equal(money(SHIPPING_FLAT), '$7.99')
  assert.equal(money(79.99), '$79.99')
})

test('money() shows the free shipping threshold as $75.00', () => {
  assert.equal(money(FREE_SHIPPING_THRESHOLD), '$75.00')
})
