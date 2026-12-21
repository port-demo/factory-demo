import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Bundle the JSX component with esbuild (shipped with vite) so it can be rendered to static HTML.
const dir = mkdtempSync(join(tmpdir(), 'cart-test-'))
const outfile = join(dir, 'entry.cjs')
await build({
  stdin: {
    contents: `
      import React from 'react'
      import { renderToStaticMarkup } from 'react-dom/server'
      import Cart from './Cart.jsx'
      export const render = (cart) => renderToStaticMarkup(React.createElement(Cart, { cart, setCart() {} }))
    `,
    resolveDir: import.meta.dirname,
    loader: 'js',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  jsx: 'automatic',
  define: { 'import.meta.env.BASE_URL': '"/"' },
  outfile,
  logLevel: 'silent',
})
const { render } = createRequire(import.meta.url)(outfile)

// Product prices: 1=54.00, 9=11.00, 15=5.00
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))
const badge = 'Free shipping</span>'

test('badge shows on the Shipping row above the threshold', () => {
  const html = render(cartOf([1, 1], [9, 1], [15, 4])) // 85.00
  assert.ok(html.includes(badge))
})

test('badge shows exactly at the threshold', () => {
  const html = render(cartOf([1, 1], [9, 1], [15, 2])) // 75.00
  assert.ok(html.includes(badge))
  assert.match(html, /Shipping<span class="ds-label"[^>]*>Free shipping<\/span><\/span><span>\$0\.00/)
})

test('no badge below the threshold, shipping still costs the flat rate', () => {
  const html = render(cartOf([1, 1], [15, 4])) // 74.00
  assert.ok(!html.includes(badge))
  assert.ok(html.includes('$7.99'))
})

test('no badge for an empty cart', () => {
  assert.ok(!render([]).includes(badge))
})
