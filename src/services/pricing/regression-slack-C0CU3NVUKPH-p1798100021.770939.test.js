import test from 'node:test'
import assert from 'node:assert/strict'
import { money, SHIPPING_FLAT, FREE_SHIPPING_THRESHOLD } from './index.js'

test('money shows two decimal places for a half-dollar amount ($10.50, not $10.5)', () => {
  assert.equal(money(10.5), '$10.50')
})

test('money does not round cents to one decimal ($7.99 shipping, $79.99 price)', () => {
  assert.equal(money(SHIPPING_FLAT), '$7.99')
  assert.equal(money(79.99), '$79.99')
})

test('money pads whole amounts with .00 (free-shipping threshold $75.00)', () => {
  assert.equal(money(FREE_SHIPPING_THRESHOLD), '$75.00')
  assert.equal(money(0), '$0.00')
})
