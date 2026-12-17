import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// Components are JSX, so load them through Vite (same plugins as the app) and render to static HTML.
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
test.after(() => vite.close())

const load = async (file) => (await vite.ssrLoadModule(file)).default
const Cart = await load('/src/components/Cart.jsx')
const Recommendations = await load('/src/components/Recommendations.jsx')
const { getProduct } = await vite.ssrLoadModule('/src/services/catalog/index.js')

const noop = () => {}
const renderCart = (cart, user) => renderToStaticMarkup(createElement(Cart, { cart, setCart: noop, user, onAdd: noop }))
const section = (html) => html.slice(html.indexOf('Recommended for you'))

test('Recommendations lists each product with its price and an Add button', () => {
  const html = renderToStaticMarkup(createElement(Recommendations, { products: [getProduct(2), getProduct(3)], onAdd: noop }))
  assert.match(html, /Recommended for you/)
  assert.match(html, /Steel Water Bottle/)
  assert.match(html, /Wireless Earbuds/)
  assert.match(html, /\$22\.50/)
  assert.equal((html.match(/>Add</g) ?? []).length, 2)
})

test('Recommendations renders nothing when there are no products', () => {
  assert.equal(renderToStaticMarkup(createElement(Recommendations, { products: [], onAdd: noop })), '')
})

test('the cart panel shows up to 3 recommendations, never cart items or out-of-stock products', () => {
  const html = renderCart([{ productId: 6, qty: 1 }], { preferredCategories: ['Tech'] })
  const recs = section(html)
  assert.equal((recs.match(/class="recommendation"/g) ?? []).length, 3)
  assert.match(recs, /Steel Water Bottle/) // same category as the Ceramic Mug in the cart
  assert.doesNotMatch(recs, /Ceramic Mug/)
  assert.doesNotMatch(recs, /Sunglasses|Throw Blanket/)
})

test('the cart panel recommendations change with the cart', () => {
  const user = { preferredCategories: [] }
  const withMug = section(renderCart([{ productId: 6, qty: 1 }], user))
  const withBoth = section(renderCart([{ productId: 6, qty: 1 }, { productId: 2, qty: 1 }], user))
  assert.match(withMug, /Steel Water Bottle/)
  assert.doesNotMatch(withBoth, /Steel Water Bottle/)
})

test('an empty cart and a guest still get popular recommendations', () => {
  const html = renderCart([], undefined)
  assert.match(html, /Your cart is empty/)
  assert.equal((section(html).match(/class="recommendation"/g) ?? []).length, 3)
})
