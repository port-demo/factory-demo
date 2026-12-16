import test from 'node:test'
import assert from 'node:assert/strict'
import { viewFromHash } from './route.js'

test('#about shows the About page', () => {
  assert.equal(viewFromHash('#about'), 'about')
})

test('empty, #cart and unknown hashes show the shop', () => {
  assert.equal(viewFromHash(''), 'shop')
  assert.equal(viewFromHash('#cart'), 'shop')
  assert.equal(viewFromHash('#nope'), 'shop')
})
