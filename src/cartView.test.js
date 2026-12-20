import test from 'node:test'
import assert from 'node:assert/strict'
import { isCartView, cartTabLinkProps } from './cartView.js'

test('the cart view is shown only for ?view=cart', () => {
  assert.equal(isCartView('?view=cart'), true)
  assert.equal(isCartView('?foo=1&view=cart'), true)
  assert.equal(isCartView(''), false)
  assert.equal(isCartView('?view=other'), false)
})

test('the new-tab link opens the cart view safely and has an accessible name', () => {
  const props = cartTabLinkProps()
  assert.equal(props.target, '_blank')
  assert.equal(props.rel, 'noopener noreferrer')
  assert.equal(props['aria-label'], 'Open cart in a new tab')
  assert.equal(props.title, 'Open cart in a new tab')
  assert.equal(isCartView(props.href), true)
})
