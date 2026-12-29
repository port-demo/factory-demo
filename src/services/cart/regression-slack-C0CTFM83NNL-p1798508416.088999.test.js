import test from 'node:test'
import assert from 'node:assert/strict'
import { addToCart } from './index.js'
import { products } from '../catalog/products.js'

// Regression for slack-C0CTFM83NNL-p1798508416.088999: Add did nothing for products priced over $50.
// The quantity added is deliberately not asserted (out of scope for this bug).
test('addToCart puts a product priced over $50 in the cart', () => {
  const expensive = products.filter((p) => p.price > 50)
  assert.ok(expensive.length > 0, 'catalog has products over $50')
  for (const p of expensive) {
    const cart = addToCart([], p.id)
    const line = cart.find((l) => l.productId === p.id)
    assert.ok(line, `${p.name} ($${p.price}) was not added to the cart`)
    assert.ok(line.qty >= 1, `${p.name} has no quantity in the cart`)
  }
})
